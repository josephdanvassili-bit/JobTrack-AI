package Job.Track.AI;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StatusController {

    @GetMapping("/api/status")
    public String getStatus() {
        return "JobTrack AI Backend is working!";
    }
}
