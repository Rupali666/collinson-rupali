Feature: Weather API

Scenario: Validate 7-day activity ranking from Open-Meteo API for one city 
    Given I request the 7-day weather forecast for "Mumbai"
    Then the API should return status code 200
    And the response should contain weather forecast for 7 days
    And each day should have at least 2 activities
    And each day's activity ranking should have a rank between 1 and 10
    And each day's activity ranking should include reasoning

Scenario: Validate 7-day activity ranking from Open-Meteo API for multiple cities 
    Given I request the 7-day weather forecast for "Mumbai","Pune", "Banglore","Nashik"
    Then the API should return status code 200
    And the response should contain weather forecast for 7 days
    And each day should have at least 2 activities
    And each day's activity ranking should have a rank between 1 and 10
    And each day's activity ranking should include reasoning


Scenario: Verify autocomplete suggestions for matching cities
    Given I navigate to the weather activity website
    When I type "Lon" in the city search box
    Then I should see autocomplete suggestions containing "London", "Long Beach", and "Long Island"
    And the suggestions list should display at least 3 matching results

Scenario: Verify no suggestions are displayed for an invalid city
    Given I navigate to the weather activity website
    When I type "Xyzabc" in the city search box
    Then I should see a message "No matching cities found"
    And the suggestions list should be empty

Scenario: Verify UI behavior when API response is slow
    Given I navigate to the weather activity website
    When I type "New" in the city search box
    Then the loader should be visible while fetching suggestions
    And I should see autocomplete suggestions after API response