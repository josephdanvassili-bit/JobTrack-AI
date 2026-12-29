
package Job.Track.AI;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
@CrossOrigin(origins = "*")
public class InternshipController {

    private final InternshipRepository internshipRepository;

    public InternshipController(InternshipRepository internshipRepository) {
        this.internshipRepository = internshipRepository;
    }

    @GetMapping
    public List<Internship> getInternships(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String location) {

        return internshipRepository.findAll().stream()
            .filter(i -> query == null || query.isBlank()
                || i.getTitle().toLowerCase().contains(query.toLowerCase())
                || i.getCompany().toLowerCase().contains(query.toLowerCase()))
            .filter(i -> category == null || category.isBlank()
                || i.getCategory().equalsIgnoreCase(category))
            .filter(i -> mode == null || mode.isBlank()
                || i.getMode().equalsIgnoreCase(mode))
            .filter(i -> location == null || location.isBlank()
                || i.getLocation().toLowerCase().contains(location.toLowerCase()))
            .toList();
    }

    @GetMapping("/{id}")
    public Internship getInternship(@PathVariable Long id) {
        return internshipRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Internship not found"));
    }

@GetMapping("/recommended")
public List<Internship> getRecommendedInternships(
        @RequestParam(defaultValue = "") String query,
        @RequestParam(defaultValue = "3") int limit) {

    return internshipRepository.findAll().stream()
        .filter(i -> query.isBlank()
            || i.getTitle().toLowerCase().contains(query.toLowerCase())
            || i.getSkills().stream().anyMatch(
                skill -> skill.toLowerCase().contains(query.toLowerCase())))
        .limit(Math.max(0, Math.min(limit, 20)))
        .toList();
}

}

