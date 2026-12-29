
package Job.Track.AI;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final UserRepository userRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedInternshipRepository savedRepository;

    public AnalyticsController(
            UserRepository userRepository,
            JobApplicationRepository applicationRepository,
            SavedInternshipRepository savedRepository) {

        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.savedRepository = savedRepository;
    }

    @GetMapping
    public Map<String, Object> getAnalytics(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Long userId = user.getId();

        List<JobApplication> applications =
                applicationRepository.findByUserId(userId);

        int totalApplied = applications.size();
        int shortlisted = 0;
        int rejected = 0;
        int interviewing = 0;

        for (JobApplication application : applications) {

            String status = application.getStatus();

            if (status == null) {
                continue;
            }

            switch (status.toLowerCase()) {
                case "shortlisted":
                    shortlisted++;
                    break;

                case "rejected":
                    rejected++;
                    break;

                case "interview":
                case "interviewing":
                    interviewing++;
                    break;
            }
        }

        int saved = savedRepository
                .findByUserId(userId).size();

        double successRate = totalApplied == 0
                ? 0.0
                : Math.round(
                    (shortlisted * 10000.0) / totalApplied
                  ) / 100.0;

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("totalApplied", totalApplied);
        response.put("savedInternships", saved);
        response.put("shortlisted", shortlisted);
        response.put("rejected", rejected);
        response.put("interviewing", interviewing);
        response.put("successRate", successRate);

        return response;
    }
}

