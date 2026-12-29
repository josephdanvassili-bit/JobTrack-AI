
package Job.Track.AI;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/interview")
public class InterviewController {

    private static final Map<String, List<Map<String, String>>> QUESTIONS =
            new HashMap<>();

    static {
        addQuestion("Software Engineering",
                "What is Object-Oriented Programming?",
                "OOP is a programming approach based on objects and classes. Its four main principles are Encapsulation, Inheritance, Polymorphism and Abstraction.");

        addQuestion("Software Engineering",
                "What is the difference between JDK, JRE and JVM?",
                "JDK is used to develop Java applications. JRE provides the environment to run Java applications. JVM executes Java bytecode.");

        addQuestion("Software Engineering",
                "What is a REST API?",
                "A REST API allows applications to communicate over HTTP using methods such as GET, POST, PUT and DELETE.");

        addQuestion("Software Engineering",
                "What is the difference between ArrayList and LinkedList?",
                "ArrayList uses a dynamic array and provides fast indexed access. LinkedList uses linked nodes and can be efficient for insertions and deletions at certain positions.");

        addQuestion("Data Science",
                "What is Machine Learning?",
                "Machine Learning is a field of AI where computers learn patterns from data and use them to make predictions or decisions.");

        addQuestion("Data Science",
                "What is the difference between supervised and unsupervised learning?",
                "Supervised learning uses labelled data. Unsupervised learning uses unlabelled data to discover patterns.");

        addQuestion("Data Science",
                "What is overfitting?",
                "Overfitting happens when a model learns training data too closely and performs poorly on new, unseen data.");

        addQuestion("Frontend Development",
                "What is the difference between HTML, CSS and JavaScript?",
                "HTML structures a webpage, CSS styles it, and JavaScript adds interactivity.");

        addQuestion("Frontend Development",
                "What is the DOM?",
                "DOM stands for Document Object Model. It represents an HTML page as a tree of objects that JavaScript can access and modify.");

        addQuestion("Frontend Development",
                "What is responsive web design?",
                "Responsive web design makes websites adapt to different screen sizes and devices using flexible layouts and CSS media queries.");
    }

    private static void addQuestion(
            String role, String question, String answer) {

        QUESTIONS.computeIfAbsent(
                role, key -> new ArrayList<>());

        Map<String, String> item = new LinkedHashMap<>();
        item.put("question", question);
        item.put("answer", answer);

        QUESTIONS.get(role).add(item);
    }

    @GetMapping("/questions")
    public Map<String, Object> getQuestions(
            @RequestParam String role) {

        List<Map<String, String>> questions =
                QUESTIONS.getOrDefault(role, List.of());

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("role", role);
        response.put("totalQuestions", questions.size());
        response.put("questions", questions);

        return response;
    }

    @GetMapping("/roles")
    public Set<String> getRoles() {
        return QUESTIONS.keySet();
    }
}

