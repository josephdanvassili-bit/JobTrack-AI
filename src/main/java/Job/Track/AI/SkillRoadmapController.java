
package Job.Track.AI;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/roadmap")
public class SkillRoadmapController {

    private static final Map<String, List<Map<String, String>>> ROADMAPS =
            new HashMap<>();

    static {
        addSkill("Software Engineering", "Java Basics",
                "Beginner", "Learn variables, loops, conditions, methods and classes.");

        addSkill("Software Engineering", "Data Structures and Algorithms",
                "Intermediate", "Practice arrays, strings, linked lists, stacks, queues and sorting.");

        addSkill("Software Engineering", "Object-Oriented Programming",
                "Intermediate", "Learn inheritance, polymorphism, abstraction and encapsulation.");

        addSkill("Software Engineering", "SQL and Databases",
                "Intermediate", "Learn SQL queries, joins, relationships and database design.");

        addSkill("Software Engineering", "Spring Boot",
                "Advanced", "Build REST APIs using controllers, services, repositories and JPA.");

        addSkill("Software Engineering", "Git and GitHub",
                "Beginner", "Learn version control, commits, branches, pull and push.");

        addSkill("Data Science", "Python Basics",
                "Beginner", "Learn Python syntax, functions, loops and data structures.");

        addSkill("Data Science", "Statistics",
                "Beginner", "Understand probability, distributions, mean, median and standard deviation.");

        addSkill("Data Science", "NumPy and Pandas",
                "Intermediate", "Learn data manipulation and numerical computing.");

        addSkill("Data Science", "Data Visualization",
                "Intermediate", "Create charts and visualizations using Python libraries.");

        addSkill("Data Science", "Machine Learning",
                "Advanced", "Learn regression, classification, clustering and model evaluation.");

        addSkill("Frontend Development", "HTML",
                "Beginner", "Learn webpage structure, elements, forms and semantic HTML.");

        addSkill("Frontend Development", "CSS",
                "Beginner", "Learn selectors, layouts, Flexbox, Grid and responsive design.");

        addSkill("Frontend Development", "JavaScript",
                "Intermediate", "Learn functions, arrays, objects, DOM and asynchronous JavaScript.");

        addSkill("Frontend Development", "React",
                "Advanced", "Learn components, props, state, hooks and routing.");

        addSkill("Frontend Development", "API Integration",
                "Advanced", "Connect frontend applications to backend REST APIs.");
    }

    private static void addSkill(
            String role, String skill,
            String level, String description) {

        ROADMAPS.computeIfAbsent(
                role, key -> new ArrayList<>());

        Map<String, String> item = new LinkedHashMap<>();
        item.put("skill", skill);
        item.put("level", level);
        item.put("description", description);

        ROADMAPS.get(role).add(item);
    }

    @GetMapping("/roles")
    public Set<String> getRoles() {
        return ROADMAPS.keySet();
    }

    @GetMapping
    public Map<String, Object> getRoadmap(
            @RequestParam String role) {

        List<Map<String, String>> skills =
                ROADMAPS.getOrDefault(role, List.of());

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("role", role);
        response.put("totalSkills", skills.size());
        response.put("roadmap", skills);

        return response;
    }
}

