package com.example.ai.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SentimentResult {
    private String sentiment;        // POSITIVE / NEGATIVE / NEUTRAL / MIXED
    private double confidence;       // 0.0 – 1.0
    private String summary;
    private List<String> keyPhrases;
}
