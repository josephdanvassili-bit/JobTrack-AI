
package Job.Track.AI;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner loadInternships(InternshipRepository repository) {
        return args -> {

            if (repository.count() == 0) {

                Internship first = new Internship();
                first.setTitle("Java Developer Intern");
                first.setCompany("Tech Solutions");
                first.setLocation("Chennai");
                first.setCategory("Software Development");
                first.setMode("Hybrid");
                first.setDescription("Work on Java and Spring Boot projects.");
                first.setStipend("₹10,000/month");
                first.setDuration("3 Months");
                first.setDeadline("2027-02-28");
                first.setSkills(List.of("Java", "Spring Boot", "MySQL"));

                Internship second = new Internship();
                second.setTitle("Python Developer Intern");
                second.setCompany("Code Labs");
                second.setLocation("Remote");
                second.setCategory("Software Development");
                second.setMode("Remote");
                second.setDescription("Build backend applications using Python.");
                second.setStipend("₹8,000/month");
                second.setDuration("2 Months");
                second.setDeadline("2027-03-15");
                second.setSkills(List.of("Python", "FastAPI", "SQL"));

                Internship third = new Internship();
                third.setTitle("Frontend Developer Intern");
                third.setCompany("Web Creators");
                third.setLocation("Bangalore");
                third.setCategory("Web Development");
                third.setMode("On-site");
                third.setDescription("Develop responsive websites.");
                third.setStipend("₹12,000/month");
                third.setDuration("3 Months");
                third.setDeadline("2027-03-30");
                third.setSkills(List.of("HTML", "CSS", "JavaScript"));

                repository.saveAll(List.of(first, second, third));
            }
        };
    }
}

