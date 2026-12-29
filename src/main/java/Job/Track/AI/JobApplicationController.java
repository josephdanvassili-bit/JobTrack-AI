
package Job.Track.AI;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    private final JobApplicationRepository applicationRepository;
    private final InternshipRepository internshipRepository;
    private final UserRepository userRepository;

    public JobApplicationController(
            JobApplicationRepository applicationRepository,
            InternshipRepository internshipRepository,
            UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.internshipRepository = internshipRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getApplications(
            Authentication authentication) {

        User user = getLoggedInUser(authentication);

        return applicationRepository.findByUserId(user.getId())
                .stream()
                .map(this::createResponse)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createApplication(
            Authentication authentication,
            @RequestBody ApplicationRequest request) {

        User user = getLoggedInUser(authentication);

        Internship internship = internshipRepository.findById(request.internshipId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Internship not found"));

        JobApplication application = new JobApplication();
        application.setUser(user);
        application.setInternship(internship);

        applicationRepository.save(application);

        return createResponse(application);
    }

    @PutMapping("/{id}")
    public Map<String, Object> updateApplication(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody UpdateApplicationRequest request) {

        User user = getLoggedInUser(authentication);

        JobApplication application = applicationRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Application not found"));

        application.setStatus(request.status);

        applicationRepository.save(application);

        return createResponse(application);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteApplication(
            Authentication authentication,
            @PathVariable Long id) {

        User user = getLoggedInUser(authentication);

        JobApplication application = applicationRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Application not found"));

        applicationRepository.delete(application);
    }

    private User getLoggedInUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Please log in");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    private Map<String, Object> createResponse(JobApplication application) {
        Internship internship = application.getInternship();

        return Map.of(
                "id", application.getId(),
                "internshipId", internship.getId(),
                "title", internship.getTitle(),
                "company", internship.getCompany(),
                "status", application.getStatus(),
                "appliedAt", application.getAppliedAt().toString()
        );
    }

    public static class ApplicationRequest {
        public Long internshipId;
    }

    public static class UpdateApplicationRequest {
        public String status;
    }
}

