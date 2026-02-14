import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import { FaRegCalendarAlt } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";
import "./Calendar.css";

const times = [
  "8:00 AM","9:00 AM","10:00 AM","11:00 AM","12:00 PM",
  "1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM",
];

const getStartOfWeek = (date) => {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
};

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const formatRange = (start) => {
  const end = addDays(start, 6);
  const sm = start.toLocaleString("default", { month: "short" });
  const em = end.toLocaleString("default", { month: "short" });
  return sm === em
    ? `${start.getDate()}–${end.getDate()} ${sm} ${start.getFullYear()}`
    : `${start.getDate()} ${sm} – ${end.getDate()} ${em} ${start.getFullYear()}`;
};

const Calendar = () => {
  const today = new Date();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [weekStartDate, setWeekStartDate] = useState(
    getStartOfWeek(today)
  );

  const [events, setEvents] = useState([]);

  /* CREATE EVENT FORM STATE */
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(today);
  const [startTime, setStartTime] = useState("10:00");
  const [startPeriod, setStartPeriod] = useState("AM");
  const [endTime, setEndTime] = useState("10:30");
  const [endPeriod, setEndPeriod] = useState("AM");
  const [eventType, setEventType] = useState("General Event");
  const [eventNotes, setEventNotes] = useState("");

  /* EDIT EVENT FORM STATE */
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState(today);
  const [editStartTime, setEditStartTime] = useState("");
  const [editStartPeriod, setEditStartPeriod] = useState("AM");
  const [editEndTime, setEditEndTime] = useState("");
  const [editEndPeriod, setEditEndPeriod] = useState("AM");
  const [editType, setEditType] = useState("");
  const [editNotes, setEditNotes] = useState("");

  /* FETCH EVENTS */
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/events");
      const data = await res.json();
      setEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const days = Array.from({ length: 7 }).map((_, i) => {
    const date = addDays(weekStartDate, i);
    return {
      day: date.toLocaleString("default", { weekday: "short" }),
      date: date.getDate(),
      fullDate: date,
    };
  });

  const getEventsForCell = (dayIndex, timeIndex) => {
    const day = days[dayIndex];
    const time = times[timeIndex];
    return events.filter(e => {
      const eventDate = new Date(e.date);
      return eventDate.toDateString() === day.fullDate.toDateString() &&
             e.startTime === time;
    });
  };

  /* CREATE EVENT */
  const handleCreateEvent = async () => {
    if (!eventTitle.trim()) {
      alert("Please enter event title");
      return;
    }

    const newEvent = {
      title: eventTitle,
      date: eventDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
      startTime: `${startTime} ${startPeriod}`,
      endTime: `${endTime} ${endPeriod}`,
      type: eventType,
      notes: eventNotes,
    };

    try {
      await fetch("http://localhost:5000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });

      await fetchEvents();
      setShowCreateModal(false);
      setWeekStartDate(getStartOfWeek(eventDate));

      // reset form
      setEventTitle("");
      setEventDate(today);
      setStartTime("10:00");
      setStartPeriod("AM");
      setEndTime("10:30");
      setEndPeriod("AM");
      setEventType("General Event");
      setEventNotes("");
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Error creating event");
    }
  };

  /* EDIT EVENT FUNCTIONS */
  const handleEditClick = (event) => {
    setSelectedEvent(event);
    
    // Parse the start and end time
    const [startTimeStr, startPeriodStr] = event.startTime.split(" ");
    const [endTimeStr, endPeriodStr] = event.endTime.split(" ");
    
    // Set edit form values
    setEditTitle(event.title);
    setEditDate(new Date(event.date));
    setEditStartTime(startTimeStr);
    setEditStartPeriod(startPeriodStr);
    setEditEndTime(endTimeStr);
    setEditEndPeriod(endPeriodStr);
    setEditType(event.type);
    setEditNotes(event.notes || "");
    
    // Close details modal and open edit modal
    setShowEventDetails(false);
    setShowEditModal(true);
  };

  const handleUpdateEvent = async () => {
    if (!editTitle.trim()) {
      alert("Please enter event title");
      return;
    }

    const updatedEvent = {
      title: editTitle,
      date: editDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
      startTime: `${editStartTime} ${editStartPeriod}`,
      endTime: `${editEndTime} ${editEndPeriod}`,
      type: editType,
      notes: editNotes,
    };

    try {
      await fetch(`http://localhost:5000/api/events/${selectedEvent._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedEvent),
      });

      await fetchEvents();
      setShowEditModal(false);
      setWeekStartDate(getStartOfWeek(editDate));
    } catch (error) {
      console.error("Error updating event:", error);
      alert("Error updating event");
    }
  };

  /* EVENT DETAILS */
  const handleEventClick = (event) => {
    setSelectedEvent(event);
    setShowEventDetails(true);
  };

  const handleDeleteEvent = async () => {
    try {
      await fetch(`http://localhost:5000/api/events/${selectedEvent._id}`, {
        method: "DELETE",
      });

      setEvents(events.filter(e => e._id !== selectedEvent._id));
      setShowEventDetails(false);
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("Error deleting event");
    }
  };

  return (
    <div className="calendar-container">

      {/* HEADER */}
      <div className="calendar-header">
        <div>
          <h1 className="calendar-title">My Calendar</h1>
          <p className="calendar-date">
            {today.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <button
          className="calendar-create-btn"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Event
        </button>
      </div>

      {/* WEEK NAV */}
      <div className="calendar-week-nav">
        <button onClick={() => setWeekStartDate(addDays(weekStartDate, -7))}>‹</button>
        <span>{formatRange(weekStartDate)}</span>
        <button onClick={() => setWeekStartDate(addDays(weekStartDate, 7))}>›</button>
      </div>

      {/* GRID */}
      <div className="calendar-grid">
        <div className="calendar-time-column">
          <div className="calendar-time-header">GMT +05:30</div>
          {times.map(t => (
            <div key={t} className="calendar-time">{t}</div>
          ))}
        </div>

        {days.map((d, di) => (
          <div key={di} className="calendar-day-column">
            <div className="calendar-day-header">
              <span>{d.date}</span>
              <strong>{d.day}</strong>
            </div>

            {times.map((_, ti) => (
              <div key={ti} className="calendar-cell">
                {getEventsForCell(di, ti).map(ev => (
                  <div
                    key={ev._id}
                    className={`calendar-event ${ev.type.toLowerCase().replace(" ", "-")}`}
                    onClick={() => handleEventClick(ev)}
                  >
                    <div className="event-title">{ev.title}</div>
                    <div className="event-time">{ev.startTime}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* EVENT DETAILS MODAL */}
      {showEventDetails && selectedEvent && (
        <div className="calendar-modal-overlay">
          <div className="event-details-modal">
            <div className="calendar-modal-header">
              <h2>Event Details</h2>
              <span onClick={() => setShowEventDetails(false)}>✕</span>
            </div>

            <div className="event-details-body">
              <p className="label">Title</p>
              <p>{selectedEvent.title}</p>

              <p className="label">Date & Time</p>
              <p>
                {new Date(selectedEvent.date).toDateString()} at {selectedEvent.startTime} - {selectedEvent.endTime}
              </p>

              <p className="label">Type</p>
              <p>{selectedEvent.type}</p>

              {selectedEvent.notes && (
                <>
                  <p className="label">Notes</p>
                  <p>{selectedEvent.notes}</p>
                </>
              )}

              <div className="event-details-actions">
                <button className="delete-btn" onClick={handleDeleteEvent}>
                  🗑 Delete
                </button>
                <button className="edit-btn" onClick={() => handleEditClick(selectedEvent)}>
                  ✏ Edit
                </button>
                <button
                  className="close-btn"
                  onClick={() => setShowEventDetails(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT EVENT MODAL */}
      {showEditModal && selectedEvent && (
        <div className="calendar-modal-overlay">
          <div className="calendar-modal">
            <div className="calendar-modal-header">
              <h2>Edit Event</h2>
              <span onClick={() => setShowEditModal(false)}>✕</span>
            </div>

            <div className="calendar-modal-body">
              <label>Event Title</label>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter event title"
              />

              <label>Date</label>
              <div className="calendar-datepicker">
                <DatePicker
                  selected={editDate}
                  onChange={(date) => setEditDate(date)}
                  openToDate={editDate}
                  dateFormat="MMMM d, yyyy"
                />
                <FaRegCalendarAlt className="calendar-icon" />
              </div>

              <div className="calendar-time-row">
                <div>
                  <label>Start Time</label>
                  <div className="calendar-time-input">
                    <input
                      value={editStartTime}
                      onChange={(e) => setEditStartTime(e.target.value)}
                      placeholder="10:00"
                    />
                    <select
                      value={editStartPeriod}
                      onChange={(e) => setEditStartPeriod(e.target.value)}
                    >
                      <option>AM</option>
                      <option>PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label>End Time</label>
                  <div className="calendar-time-input">
                    <input
                      value={editEndTime}
                      onChange={(e) => setEditEndTime(e.target.value)}
                      placeholder="11:00"
                    />
                    <select
                      value={editEndPeriod}
                      onChange={(e) => setEditEndPeriod(e.target.value)}
                    >
                      <option>AM</option>
                      <option>PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <label>Event Type</label>
              <select
                value={editType}
                onChange={(e) => setEditType(e.target.value)}
              >
                <option>General Event</option>
                <option>Meeting</option>
                <option>Reminder</option>
                <option>Schedule Meeting</option>
              </select>

              <label>Notes (Optional)</label>
              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add event notes or description"
              />

              <div className="calendar-modal-actions">
                <button
                  className="calendar-cancel-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="calendar-save-btn"
                  onClick={handleUpdateEvent}
                >
                  Update Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {showCreateModal && (
        <div className="calendar-modal-overlay">
          <div className="calendar-modal">
            <div className="calendar-modal-header">
              <h2>Create New Event</h2>
              <span onClick={() => setShowCreateModal(false)}>✕</span>
            </div>

            <div className="calendar-modal-body">
              <label>Event Title</label>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Enter event title"
              />

              <label>Date</label>
              <div className="calendar-datepicker">
                <DatePicker
                  selected={eventDate}
                  onChange={(date) => setEventDate(date)}
                  openToDate={eventDate}
                  dateFormat="MMMM d, yyyy"
                />
                <FaRegCalendarAlt className="calendar-icon" />
              </div>

              <div className="calendar-time-row">
                <div>
                  <label>Start Time</label>
                  <div className="calendar-time-input">
                    <input
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      placeholder="10:00"
                    />
                    <select
                      value={startPeriod}
                      onChange={(e) => setStartPeriod(e.target.value)}
                    >
                      <option>AM</option>
                      <option>PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label>End Time</label>
                  <div className="calendar-time-input">
                    <input
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      placeholder="11:00"
                    />
                    <select
                      value={endPeriod}
                      onChange={(e) => setEndPeriod(e.target.value)}
                    >
                      <option>AM</option>
                      <option>PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <label>Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                <option>General Event</option>
                <option>Meeting</option>
                <option>Reminder</option>
                <option>Schedule Meeting</option>
              </select>

              <label>Notes (Optional)</label>
              <textarea
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder="Add event notes or description"
              />

              <div className="calendar-modal-actions">
                <button
                  className="calendar-cancel-btn"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="calendar-save-btn"
                  onClick={handleCreateEvent}
                >
                  Create Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;