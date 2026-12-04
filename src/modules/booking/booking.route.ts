import { Router } from "express";
import { bookingControllers } from "./booking.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

USER_ROLE
const router = Router();

router.post("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), bookingControllers.bookTickets);
router.get("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), bookingControllers.getUserBookings);
router.patch("/:id/cancel", auth(USER_ROLE.attendee, USER_ROLE.organizer), bookingControllers.cancelBooking);

export const bookingRoutes = router;