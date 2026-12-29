
package Job.Track.AI;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "saved_internships")
public class SavedInternship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "internship_id", nullable = false)
    private Internship internship;

    private LocalDateTime savedAt;

    public SavedInternship() {
    }

    @PrePersist
    public void onSave() {
        savedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Internship getInternship() {
        return internship;
    }

    public void setInternship(Internship internship) {
        this.internship = internship;
    }

    public LocalDateTime getSavedAt() {
        return savedAt;
    }
}


