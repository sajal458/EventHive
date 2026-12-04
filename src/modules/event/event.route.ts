import { Router } from 'express';
import { eventController } from "./event.controller";
import auth from '../../middleware/auth';
import { USER_ROLE } from '../../types';


const eventRouter = Router();

eventRouter.post("/",auth(USER_ROLE.organizer),eventController.createEvent);
eventRouter.get("/",eventController.getAllEvents);
eventRouter.get("/:id",eventController.getSingleEvent);
eventRouter.patch("/:id", auth(USER_ROLE.organizer), eventController.updateEvent);
eventRouter.delete("/:id",auth(USER_ROLE.organizer),eventController.deleteEvent);

export default eventRouter