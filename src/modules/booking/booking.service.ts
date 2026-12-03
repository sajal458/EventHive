import { pool } from "../../DB";



const bookTicketsIntoDb=async (id: number, payload: { event_id: number; tickets_booked: number })=>{
  const { event_id, tickets_booked}=payload;

  const eventResult=await pool.query(
    `select id,organizer_id,date,price,available_seats from events where id = $1`,
    [event_id]
  );

      if(eventResult.rowCount===0){
    return { statusCode: 404, message: "Event not found" };
  }

  const event = eventResult.rows[0];

  
  if (event.organizer_id === id){
    return { statusCode: 403, message: "Organizers cannot book their own events" };
  }

  
  if (new Date(event.date)<= new Date()){
    return { statusCode: 400, message: "Event date has already passed" };
  }

  
  if (event.available_seats <tickets_booked) {
    return { statusCode: 400, message: "Insufficient seats" };
  }
  const totalPrice = event.price*tickets_booked;

  await pool.query(
    `update events set available_seats = available_seats - $1, updated_at = current_timestamp where id = $2`,
    [tickets_booked, event_id]
  );

  const result = await pool.query(
    `insert into bookings (event_id, attendee_id, tickets_booked, total_price, status)
     values ($1, $2, $3, $4, 'confirmed')
     returning *`,
    [event_id,id, tickets_booked, totalPrice]
  );

  return { statusCode: 201, data: result.rows[0] };
};


const getUserBookingsFromDb = async (userId: number) => {
  const result = await pool.query(
    `select
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id as event_id,
       e.title as event_title,
       e.date as event_date,
       e.location as event_location
     from bookings b
     join events e on b.event_id = e.id
     where b.attendee_id = $1
     order by b.created_at desc`,
    [userId]
  );

  const newBookings = result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));

  return newBookings;
};


const cancelBookingInDb = async (bookingId: number, userId: number) => {
 
  const bookingResult = await pool.query(
    `select b.*, e.date as event_date
     from bookings b
     join events e on b.event_id = e.id
     where b.id = $1`,
    [bookingId]
  );

  if (bookingResult.rowCount === 0) {
    return { statusCode: 404, message: "Booking not found" };
  }

  const booking = bookingResult.rows[0];

  if (booking.attendee_id !== userId) {
    return { statusCode: 403, message: "You are not authorized to cancel this booking" };
  }


  if (booking.status === "cancelled") {
    return { statusCode: 409, message: "Booking is already cancelled" };
  }

  
  if (new Date(booking.event_date) <= new Date()) {
    return { statusCode: 400, message: "Cannot cancel booking after event has started" };
  }

  
  const updatedBooking = await pool.query(
    `update bookings
     set status = 'cancelled', updated_at = current_timestamp
     where id = $1
     returning *`,
    [bookingId]
  );

  await pool.query(
    `update events
     set available_seats = available_seats + $1, updated_at = current_timestamp
     where id = $2`,
    [booking.tickets_booked, booking.event_id]
  );

  return { statusCode: 200, data: updatedBooking.rows[0] };
};

export const bookingServices = {
  bookTicketsIntoDb,
  getUserBookingsFromDb,
  cancelBookingInDb,
};