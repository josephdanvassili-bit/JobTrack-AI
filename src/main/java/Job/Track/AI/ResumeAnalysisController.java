
package Job.Track.AI;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/ai")
public class ResumeAnalysisController {

    private static final Map<String, List<String>> ROLE_KEYWORDS = Map.of(
        "Software Engineering", List.of(
            "java", "python", "javascript", "git", "sql",
            "rest", "api", "testing", "data structures",
            "algorithms", "spring"
        ),
        "Data Science", List.of(
            "python", "sql", "pandas", "statistics",
            "machine learning", "visualization",
            "regression", "tableau", "numpy", "excel"
        ),
        "Product Design", List.of(
            "figma", "user research", "prototyping",
            "wireframes", "usability", "accessibility",
            "design system", "interviews"
        ),
        "Marketing", List.of(
            "campaign", "seo", "analytics", "content",
            "social media", "a/b", "excel", "brand", "email"
        ),
        "Finance", List.of(
            "excel", "financial modeling", "valuation",
            "accounting", "powerpoint", "analysis",
            "dcf", "forecast"
        )
    );

    @PostMapping("/resume-analysis")
    public Map<String, Object> analyzeResume(
            @RequestBody ResumeRequest request) {

        if (request.resumeText == null || request.resumeText.isBlank()) {
            throw new IllegalArgumentException("Resume text is required");
        }

        String text = request.resumeText;
        String lower = text.toLowerCase();

        String role = request.targetRole == null
                ? "Software Engineering" : request.targetRole;

        List<String> keywords = ROLE_KEYWORDS.getOrDefault(
                role, ROLE_KEYWORDS.get("Software Engineering"));

        List<String> found = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        for (String keyword : keywords) {
            if (lower.contains(keyword)) {
                found.add(keyword);
            } else {
                missing.add(keyword);
            }
        }

        List<String> sections = List.of(
                "education", "experience", "projects", "skills");

        List<String> presentSections = new ArrayList<>();

        for (String section : sections) {
            if (lower.contains(section)) {
                presentSections.add(section);
            }
        }

        List<String> verbs = List.of(
                "built", "led", "designed", "developed",
                "created", "improved", "launched",
                "analyzed", "implemented", "managed");

        int verbCount = 0;

        for (String verb : verbs) {
            if (lower.contains(verb)) {
                verbCount++;
            }
        }

        int wordCount = text.trim().split("\\s+").length;

        int score = (int) Math.round(
                (found.size() * 40.0 / keywords.size())
                + (presentSections.size() * 25.0 / 4)
                + (Math.min(verbCount, 5) * 15.0 / 5)
                + 5
        );

        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        if (found.size() >= keywords.size() / 2.0) {
            strengths.add("Covers " + found.size()
                    + " key " + role + " skills recruiters search for.");
        } else {
            improvements.add("Only " + found.size()
                    + " of " + keywords.size()
                    + " common " + role
                    + " keywords appear. Add skills you genuinely have.");
        }

        if (presentSections.size() == 4) {
            strengths.add("Has all four core sections: Education, Experience, Projects and Skills.");
        } else {
            improvements.add("Add missing sections: "
                    + getMissingSections(sections, presentSections));
        }

        if (verbCount >= 4) {
            strengths.add("Uses strong action verbs.");
        } else {
            improvements.add("Use action verbs like Built, Led, Developed and Improved.");
        }

        if (wordCount < 150) {
            improvements.add("Resume is short. Aim for 300–600 words on one page.");
        } else if (wordCount > 700) {
            improvements.add("Resume is long. Try to keep it within one page.");
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("score", Math.min(score, 100));
        result.put("wordCount", wordCount);
        result.put("strengths", strengths);
        result.put("improvements", improvements);
        result.put("foundKeywords", found);
        result.put("missingKeywords", missing);

        return result;
    }

    private String getMissingSections(
            List<String> all, List<String> present) {

        List<String> missing = new ArrayList<>();

        for (String section : all) {
            if (!present.contains(section)) {
                missing.add(section);
            }
        }

        return String.join(", ", missing);
    }

    public static class ResumeRequest {
        public String resumeText;
        public String targetRole;
    }
}
