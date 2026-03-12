package com.example.ai.service;

import com.example.ai.dto.ChatRequest;
import com.example.ai.dto.ChatResponse;
import com.example.ai.dto.SentimentResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    private final ChatModel chatModel;

    @Value("${spring.ai.ollama.chat.options.model:llama3}")
    private String modelName;

    // In-memory session store for multi-turn chat
    // In production use Redis or a DB-backed store
    private final Map<String, List<Message>> sessions = new ConcurrentHashMap<>();

    // ── 1. Simple Chat ────────────────────────────────────────────────────────

    /**
     * Single-turn: send a message, get a reply. No memory.
     */
    public ChatResponse simpleChat(String userMessage) {
        log.debug("simpleChat: {}", userMessage);
        long start = System.currentTimeMillis();

        String reply = ChatClient.create(chatModel)
                .prompt()
                .system("You are a helpful assistant. Be concise and friendly.")
                .user(userMessage)
                .call()
                .content();

        return ChatResponse.builder()
                .reply(reply)
                .model(modelName)
                .processingTimeMs(System.currentTimeMillis() - start)
                .build();
    }

    // ── 2. Multi-Turn Chat with Memory ────────────────────────────────────────

    /**
     * Multi-turn: maintains conversation history per sessionId.
     * If sessionId is null, a new session is created.
     */
    public ChatResponse chat(ChatRequest request) {
        log.debug("chat session={} message={}", request.getSessionId(), request.getMessage());
        long start = System.currentTimeMillis();

        String sessionId = request.getSessionId() != null
                ? request.getSessionId()
                : UUID.randomUUID().toString();

        // Retrieve or create history
        List<Message> history = sessions.computeIfAbsent(sessionId, k -> new ArrayList<>());

        // Add the new user message
        history.add(new UserMessage(request.getMessage()));

        // Build prompt with system + history
        List<Message> allMessages = new ArrayList<>();
        allMessages.add(new SystemMessage(
                "You are a helpful, friendly assistant. Remember previous messages in this conversation."));
        allMessages.addAll(history);

        Prompt prompt = new Prompt(allMessages);
        String reply = chatModel.call(prompt).getResult().getOutput().getContent();

        // Persist the assistant reply into history
        history.add(new AssistantMessage(reply));

        // Limit history to last 20 messages to avoid context overflow
        if (history.size() > 20) {
            history.subList(0, history.size() - 20).clear();
        }

        return ChatResponse.builder()
                .reply(reply)
                .sessionId(sessionId)
                .model(modelName)
                .processingTimeMs(System.currentTimeMillis() - start)
                .build();
    }

    // ── 3. Summarize ──────────────────────────────────────────────────────────

    /**
     * Summarize any text in a given number of sentences.
     */
    public ChatResponse summarize(String text, int sentences) {
        log.debug("summarize: {} sentences requested", sentences);
        long start = System.currentTimeMillis();

        String prompt = String.format(
                "Summarize the following text in exactly %d sentence(s). " +
                "Return only the summary, no preamble.\n\nText:\n%s", sentences, text);

        String reply = ChatClient.create(chatModel)
                .prompt()
                .user(prompt)
                .call()
                .content();

        return ChatResponse.builder()
                .reply(reply)
                .model(modelName)
                .processingTimeMs(System.currentTimeMillis() - start)
                .build();
    }

    // ── 4. Translate ──────────────────────────────────────────────────────────

    /**
     * Translate text to a target language.
     */
    public ChatResponse translate(String text, String targetLanguage) {
        log.debug("translate to: {}", targetLanguage);
        long start = System.currentTimeMillis();

        String prompt = String.format(
                "Translate the following text to %s. " +
                "Return only the translated text, nothing else.\n\nText:\n%s",
                targetLanguage, text);

        String reply = ChatClient.create(chatModel)
                .prompt()
                .user(prompt)
                .call()
                .content();

        return ChatResponse.builder()
                .reply(reply)
                .model(modelName)
                .processingTimeMs(System.currentTimeMillis() - start)
                .build();
    }

    // ── 5. Sentiment Analysis ─────────────────────────────────────────────────

    /**
     * Analyze sentiment of a text. Returns structured JSON parsed into SentimentResult.
     */
    public SentimentResult analyzeSentiment(String text) {
        log.debug("analyzeSentiment: {}", text);

        String prompt = """
                Analyze the sentiment of the following text.
                Respond ONLY with a valid JSON object — no markdown, no explanation.
                Use this exact format:
                {
                  "sentiment": "POSITIVE|NEGATIVE|NEUTRAL|MIXED",
                  "confidence": 0.0-1.0,
                  "summary": "one sentence summary",
                  "keyPhrases": ["phrase1", "phrase2"]
                }
                
                Text: """ + text;

        String raw = ChatClient.create(chatModel)
                .prompt()
                .user(prompt)
                .call()
                .content();

        return parseSentiment(raw);
    }

    // ── 6. Code Review ────────────────────────────────────────────────────────

    /**
     * Review a code snippet and return suggestions.
     */
    public ChatResponse reviewCode(String code, String language) {
        log.debug("reviewCode: language={}", language);
        long start = System.currentTimeMillis();

        String prompt = String.format("""
                You are an expert %s developer.
                Review the following code for:
                - Bugs and logical errors
                - Performance issues
                - Security vulnerabilities
                - Best practice violations
                
                Be specific and actionable. Format your response as a numbered list.
                
                Code:
                ```%s
                %s
                ```
                """, language, language, code);

        String reply = ChatClient.create(chatModel)
                .prompt()
                .system("You are a senior software engineer specializing in code review.")
                .user(prompt)
                .call()
                .content();

        return ChatResponse.builder()
                .reply(reply)
                .model(modelName)
                .processingTimeMs(System.currentTimeMillis() - start)
                .build();
    }

    // ── 7. Clear Session ──────────────────────────────────────────────────────

    public void clearSession(String sessionId) {
        sessions.remove(sessionId);
        log.debug("Cleared session: {}", sessionId);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private SentimentResult parseSentiment(String raw) {
        try {
            // Strip markdown code fences if model wrapped the JSON
            String json = raw.replaceAll("```json", "")
                             .replaceAll("```", "")
                             .trim();

            String sentiment   = extractJsonString(json, "sentiment");
            double confidence  = extractJsonDouble(json, "confidence");
            String summary     = extractJsonString(json, "summary");
            List<String> phrases = extractJsonArray(json, "keyPhrases");

            return SentimentResult.builder()
                    .sentiment(sentiment.toUpperCase())
                    .confidence(confidence)
                    .summary(summary)
                    .keyPhrases(phrases)
                    .build();

        } catch (Exception e) {
            log.warn("Failed to parse sentiment JSON, returning raw: {}", e.getMessage());
            return SentimentResult.builder()
                    .sentiment("UNKNOWN")
                    .confidence(0.0)
                    .summary(raw)
                    .keyPhrases(List.of())
                    .build();
        }
    }

    private String extractJsonString(String json, String key) {
        String pattern = "\"" + key + "\"\\s*:\\s*\"([^\"]+)\"";
        java.util.regex.Matcher m = java.util.regex.Pattern.compile(pattern).matcher(json);
        return m.find() ? m.group(1) : "";
    }

    private double extractJsonDouble(String json, String key) {
        String pattern = "\"" + key + "\"\\s*:\\s*([0-9.]+)";
        java.util.regex.Matcher m = java.util.regex.Pattern.compile(pattern).matcher(json);
        return m.find() ? Double.parseDouble(m.group(1)) : 0.0;
    }

    private List<String> extractJsonArray(String json, String key) {
        String pattern = "\"" + key + "\"\\s*:\\s*\\[([^\\]]+)\\]";
        java.util.regex.Matcher m = java.util.regex.Pattern.compile(pattern).matcher(json);
        if (!m.find()) return List.of();
        String inner = m.group(1);
        return Arrays.stream(inner.split(","))
                .map(s -> s.replaceAll("\"", "").trim())
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
