import React, { useState, useEffect } from "react";
import "./DashBoard.css";
import { FiCalendar, FiClock, FiShare2 } from "react-icons/fi";
const DashBoard = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [eventsThisMonth, setEventsThisMonth] = useState(0);
  const [upcomingEventsCount, setUpcomingEventsCount] = useState(0);
  const schedule = [
    { activity: "Morning Exercise", time: "06:00 AM" },
    { activity: "Meditation", time: "07:00 PM" },
    { activity: "Reading Time", time: "08:00 PM" },
  ];
  // Fetch events from backend
  useEffect(() => {
    fetchEvents();
  }, []);
  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/events");
      const data = await res.json();
      setEvents(data);
      filterEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };
  // Filter events for current month and upcoming
  const filterEvents = (allEvents) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    // Get events for current month
    const currentMonthEvents = allEvents.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getMonth() === currentMonth && 
             eventDate.getFullYear() === currentYear;
    });
    
    // Get upcoming events (next 7 days)
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const upcomingEvents = allEvents.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= today && eventDate <= nextWeek;
    });
    // Sort upcoming events by date (ascending)
    const sortedUpcomingEvents = [...upcomingEvents].sort((a, b) => {
      return new Date(a.date) - new Date(b.date);
    });
    // Take only 5-6 upcoming events
    const topUpcomingEvents = sortedUpcomingEvents.slice(0, 6);
    setFilteredEvents(topUpcomingEvents);
    setEventsThisMonth(currentMonthEvents.length);
    setUpcomingEventsCount(upcomingEvents.length);
  };
  // Format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  // Get month name
  const getCurrentMonthName = () => {
    const today = new Date();
    return today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };
  const handleShareEvent = (event) => {
    // Share functionality (you can customize this)
    const eventText = `${event.title} on ${formatDate(event.date)} at ${event.startTime}`;
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: eventText,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(eventText);
      alert('Event details copied to clipboard!');
    }
  };
  const handleShareSchedule = (scheduleItem) => {
    const scheduleText = `${scheduleItem.activity} at ${scheduleItem.time}`;
    if (navigator.share) {
      navigator.share({
        title: scheduleItem.activity,
        text: scheduleText,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(scheduleText);
      alert('Schedule copied to clipboard!');
    }
  };
  return (
    <div className="dashboard-container">
      <h1 className="dashboard-page-title">Dashboard</h1>
      {/* TOP CARDS */}
      <div className="dashboard-top-cards">
        <div className="dashboard-top-card dashboard-card-blue">
          <div>
            <p>Events This Month</p>
            <h2>{eventsThisMonth}</h2>
            <span>{getCurrentMonthName()}</span>
          </div>
          <FiCalendar size={36} />
        </div>
        
        <div className="dashboard-top-card dashboard-card-purple">
          <div>
            <p>Upcoming Events</p>
            <h2>{upcomingEventsCount}</h2>
            <span>Next 7 days</span>
          </div>
          <FiCalendar size={36} />
        </div>
        <div className="dashboard-top-card dashboard-card-green">
          <div>
            <p>Daily Life Schedule</p>
            <h2>3</h2>
            <span>Routines</span>
          </div>
          <FiClock size={36} />
        </div>
      </div>
      {/* BOTTOM SECTION */}
      <div className="dashboard-bottom-row">
        {/* Upcoming Events */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>
              <FiCalendar /> Upcoming Events
            </h3>
          </div>
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event, index) => (
              <div key={event._id || index} className="dashboard-list-item">
                <div>
                  <h4>{event.title}</h4>
                  <p>
                    {formatDate(event.date)} at {event.startTime}
                  </p>
                </div>
                <button 
                  className="dashboard-share-btn"
                  onClick={() => handleShareEvent(event)}
                >
                  <FiShare2 /> Share
                </button>
              </div>
            ))
          ) : (
            <div className="dashboard-empty-state">
              <p>No upcoming events in the next 7 days</p>
            </div>
          )}
        </div>
        {/* Daily Life Schedule */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>
              <FiClock /> Daily Life Schedule
            </h3>
          </div>
          {schedule.map((s, i) => (
            <div key={i} className="dashboard-list-item">
              <div>
                <h4>{s.activity}</h4>
                <p>{s.time}</p>
              </div>
              <button 
                className="dashboard-share-btn"
                onClick={() => handleShareSchedule(s)}
              >
                <FiShare2 /> Share
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default DashBoard;