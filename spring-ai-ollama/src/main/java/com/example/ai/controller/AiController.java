package com.example.ai.controller;

import com.example.ai.dto.*;
import com.example.ai.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "AI", description = "Ollama-powered AI endpoints")
public class AiController {

    private final AiService aiService;

    // ── 1. Simple single-turn chat ────────────────────────────────────────────

    @PostMapping("/chat/simple")
    @Operation(
        summary = "Simple chat",
        description = "Single-turn: send a message and get a reply. No memory between calls.")
    public ResponseEntity<ApiResponse<ChatResponse>> simpleChat(
            @RequestParam @NotBlank String message) {
        log.info("simpleChat: {}", message);
        return ResponseEntity.ok(ApiResponse.success(aiService.simpleChat(message)));
    }

    // ── 2. Multi-turn chat with memory ────────────────────────────────────────

    @PostMapping("/chat")
    @Operation(
        summary = "Multi-turn chat",
        description = "Stateful conversation. First call returns a sessionId — " +
                      "include it in follow-up requests to maintain context.")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(
            @Valid @RequestBody ChatRequest request) {
        log.info("chat session={}", request.getSessionId());
        return ResponseEntity.ok(ApiResponse.success(aiService.chat(request)));
    }

    // ── 3. Clear chat session ─────────────────────────────────────────────────

    @DeleteMapping("/chat/session/{sessionId}")
    @Operation(
        summary = "Clear chat session",
        description = "Deletes all conversation history for the given sessionId.")
    public ResponseEntity<ApiResponse<String>> clearSession(
            @PathVariable String sessionId) {
        aiService.clearSession(sessionId);
        return ResponseEntity.ok(ApiResponse.success("Session cleared", sessionId));
    }

    // ── 4. Summarize text ─────────────────────────────────────────────────────

    @PostMapping("/summarize")
    @Operation(
        summary = "Summarize text",
        description = "Returns a summary of the provided text in N sentences.")
    public ResponseEntity<ApiResponse<ChatResponse>> summarize(
            @RequestParam @NotBlank String text,
            @RequestParam(defaultValue = "3") int sentences) {
        log.info("summarize: {} sentences", sentences);
        return ResponseEntity.ok(ApiResponse.success(aiService.summarize(text, sentences)));
    }

    // ── 5. Translate ──────────────────────────────────────────────────────────

    @PostMapping("/translate")
    @Operation(
        summary = "Translate text",
        description = "Translates text to the specified target language.")
    public ResponseEntity<ApiResponse<ChatResponse>> translate(
            @RequestParam @NotBlank String text,
            @RequestParam @NotBlank String targetLanguage) {
        log.info("translate to: {}", targetLanguage);
        return ResponseEntity.ok(ApiResponse.success(aiService.translate(text, targetLanguage)));
    }

    // ── 6. Sentiment analysis ─────────────────────────────────────────────────

    @PostMapping("/sentiment")
    @Operation(
        summary = "Sentiment analysis",
        description = "Analyzes text sentiment. Returns POSITIVE/NEGATIVE/NEUTRAL/MIXED " +
                      "with confidence score, summary, and key phrases.")
    public ResponseEntity<ApiResponse<SentimentResult>> sentiment(
            @RequestParam @NotBlank String text) {
        log.info("sentiment analysis");
        return ResponseEntity.ok(ApiResponse.success(aiService.analyzeSentiment(text)));
    }

    // ── 7. Code review ────────────────────────────────────────────────────────

    @PostMapping("/code-review")
    @Operation(
        summary = "Code review",
        description = "Reviews code for bugs, performance issues, and best practices. " +
                      "Specify language (e.g. java, python, javascript).")
    public ResponseEntity<ApiResponse<ChatResponse>> codeReview(
            @RequestParam @NotBlank String code,
            @RequestParam(defaultValue = "java") String language) {
        log.info("code review: language={}", language);
        return ResponseEntity.ok(ApiResponse.success(aiService.reviewCode(code, language)));
    }
}
