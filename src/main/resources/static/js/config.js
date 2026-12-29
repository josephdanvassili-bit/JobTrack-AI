/*
 * JobTrack AI — frontend configuration
 * -------------------------------------
 * API_BASE_URL   : where your Spring Boot REST API lives.
 * USE_MOCK_DATA  : true  -> the app runs fully in the browser with sample data
 *                  false -> every call in js/api.js goes to your Spring Boot API
 *
 * When your backend is running, set USE_MOCK_DATA to false.
 * Remember to enable CORS in Spring Boot for this frontend's origin, e.g.
 *   @CrossOrigin(origins = "http://localhost:3000")
 */
const CONFIG = {
  API_BASE_URL: "http://localhost:8080/api",
  USE_MOCK_DATA: true,
  TOKEN_KEY: "jobtrack_token",
  USER_KEY: "jobtrack_user",
};
