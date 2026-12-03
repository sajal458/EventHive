import { Router } from "express";
import { bookingControllers } from "./booking.controller";
import auth from "../../middleware/auth";


const router = Router();

router.post("/", auth("attendee", "organizer"), bookingControllers.bookTickets);
router.get("/", auth("attendee", "organizer"), bookingControllers.getUserBookings);
router.patch("/:id/cancel", auth("attendee", "organizer"), bookingControllers.cancelBooking);

export const bookingRoutes = router;