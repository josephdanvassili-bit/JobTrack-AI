
package Job.Track.AI;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/saved")
public class SavedInternshipController {

    private final SavedInternshipRepository savedRepository;
    private final InternshipRepository internshipRepository;
    private final UserRepository userRepository;

    public SavedInternshipController(
            SavedInternshipRepository savedRepository,
            InternshipRepository internshipRepository,
            UserRepository userRepository) {
        this.savedRepository = savedRepository;
        this.internshipRepository = internshipRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Long> getSavedInternships(Authentication authentication) {
        User user = getLoggedInUser(authentication);

        return savedRepository.findByUserId(user.getId())
                .stream()
                .map(saved -> saved.getInternship().getId())
                .toList();
    }

    @PostMapping("/{internshipId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveInternship(
            Authentication authentication,
            @PathVariable Long internshipId) {

        User user = getLoggedInUser(authentication);

        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Internship not found"));

        if (savedRepository.findByUserIdAndInternshipId(
                user.getId(), internshipId).isEmpty()) {

            SavedInternship saved = new SavedInternship();
            saved.setUser(user);
            saved.setInternship(internship);

            savedRepository.save(saved);
        }
    }

    @DeleteMapping("/{internshipId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeSavedInternship(
            Authentication authentication,
            @PathVariable Long internshipId) {

        User user = getLoggedInUser(authentication);

        SavedInternship saved = savedRepository
                .findByUserIdAndInternshipId(user.getId(), internshipId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Saved internship not found"));

        savedRepository.delete(saved);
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
}
  

