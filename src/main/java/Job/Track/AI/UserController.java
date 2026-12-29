
package Job.Track.AI;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get the logged-in student's profile
    @GetMapping("/me")
    public Map<String, Object> getProfile(Authentication authentication) {

        User user = getLoggedInUser(authentication);

        return createUserResponse(user);
    }

    // Update the logged-in student's profile
    @PutMapping("/me")
    public Map<String, Object> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request) {

        User user = getLoggedInUser(authentication);

        user.setFullName(request.fullName);
        user.setUniversity(request.university);
        user.setMajor(request.major);

        userRepository.save(user);

        return createUserResponse(user);
    }

    private User getLoggedInUser(Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Please log in"
            );
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));
    }

    private Map<String, Object> createUserResponse(User user) {
        return Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "university", user.getUniversity() == null ? "" : user.getUniversity(),
                "major", user.getMajor() == null ? "" : user.getMajor()
        );
    }

    public static class UpdateProfileRequest {
        public String fullName;
        public String university;
        public String major;
    }
}

