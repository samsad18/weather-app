<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

include("db_config.php");

// Create the weather_forecast table if it doesn't exist
function createTableIfNotExists($conn) {
    $createTableQuery = "
        CREATE TABLE IF NOT EXISTS weather_forecast (
            id INT AUTO_INCREMENT PRIMARY KEY,
            date DATETIME NOT NULL,
            city VARCHAR(100) NOT NULL,
            temp_c FLOAT NOT NULL,
            wind_kph FLOAT NOT NULL,
            humidity INT NOT NULL,
            description VARCHAR(255) NOT NULL
        );
    ";
    if (!mysqli_query($conn, $createTableQuery)) {
        die("Error creating table: " . mysqli_error($conn));
    }
}

// Function to fetch and store weather data
function fetchAndStoreWeatherData($city, $apiKey, $conn) {
    $url = "https://api.openweathermap.org/data/2.5/weather?q=$city&appid=$apiKey&units=metric";
    
    $response = @file_get_contents($url);
    if ($response === false) {
        die("Error fetching weather data from API.");
    }

    $weatherData = json_decode($response, true);

    if ($weatherData && isset($weatherData['main'], $weatherData['wind'], $weatherData['weather'][0])) {
        $date = date('Y-m-d H:i:s');
        $tempC = $weatherData['main']['temp'];
        $windKph = $weatherData['wind']['speed'] * 3.6; // Convert m/s to km/h
        $humidity = $weatherData['main']['humidity'];
        $description = $weatherData['weather'][0]['description'];

        // Check if the data for today already exists in the database
        $stmt = $conn->prepare("SELECT * FROM weather_forecast WHERE city=? AND DATE(date) = CURDATE()");
        $stmt->bind_param("s", $city);
        $stmt->execute();
        $result = $stmt->get_result();

        if (mysqli_num_rows($result) == 0) {
            $stmt = $conn->prepare("INSERT INTO weather_forecast (date, city, temp_c, wind_kph, humidity, description) 
                                    VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("ssddis", $date, $city, $tempC, $windKph, $humidity, $description);
            $stmt->execute();
        }
    } else {
        echo "Failed to fetch weather data for $city.<br>";
    }
}

// Default city and API key
$defaultCity = "Gorkha";
$apiKey = "44d8a604c3e02db6af46241220ddbb19";

// Ensure the table exists
createTableIfNotExists($conn);

// Fetch and store the weather data for the default city
fetchAndStoreWeatherData($defaultCity, $apiKey, $conn);

// Display the latest weather data
$result = mysqli_query($conn, "SELECT * FROM weather_forecast WHERE city='$defaultCity' ORDER BY date DESC LIMIT 1");

if (mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    echo "<h2>Weather in " . htmlspecialchars($row['city']) . "</h2>";
    echo "<p>Temperature: " . $row['temp_c'] . "°C</p>";
    echo "<p>Wind Speed: " . $row['wind_kph'] . " km/h</p>";
    echo "<p>Humidity: " . $row['humidity'] . "%</p>";
    echo "<p>Condition: " . ucfirst($row['description']) . "</p>";
} else {
    echo "<p>No weather data available.</p>";
}

// Close the database connection
mysqli_close($conn);
?>
