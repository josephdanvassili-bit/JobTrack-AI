
package Job.Track.AI;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "internships")
public class Internship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String company;
    private String location;
    private String category;
    private String mode;

    @Column(length = 2000)
    private String description;

    private String stipend;
    private String duration;
    private String deadline;

    @ElementCollection
    @CollectionTable(
        name = "internship_skills",
        joinColumns = @JoinColumn(name = "internship_id")
    )
    @Column(name = "skill")
    private List<String> skills;

    public Internship() {
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStipend() { return stipend; }
    public void setStipend(String stipend) { this.stipend = stipend; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }

    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }
}

