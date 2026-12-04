import type { Request, Response } from "express";
import { eventService } from "./event.service";
import { pool } from "../../DB";

const createEvent = async (req: Request, res: Response) => {
  try {
    const payload = {
      ...req.body,
      organizer_id: req.user?.id,
    };

    const result = await eventService.createEventInDb(payload);

    res.status(201).json({
      success: true,
      message: "Event created successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const eventsList = await eventService.displayEventFromDb();

    res.status(200).json({
      success: true,
      data: eventsList.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const event = await eventService.getSingleEventDB(id as string);

    if (event.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found!!",
      });
    }

    res.status(200).json({
      success: true,
      message:"Events retrieved successfully",
      data: event.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
  
const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const payload = req.body;

    
    if (!payload || Object.keys(payload).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty",
      });
    }

    
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

  

    
    if (
      payload.title !== undefined &&
      (typeof payload.title !== "string" || !payload.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title cannot be empty",
      });
    }

    
    if (
      payload.total_seats !== undefined &&
      (!Number.isInteger(payload.total_seats) ||
        payload.total_seats <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer",
      });
    }
    if (
      payload.price !== undefined &&
      (typeof payload.price !== "number" || payload.price < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number",
      });
    }

    if (
      payload.description !== undefined &&
      typeof payload.description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    
    if (
      payload.location !== undefined &&
      (typeof payload.location !== "string" || !payload.location.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Location cannot be empty",
      });
    }

    
    if (
      payload.date !== undefined &&
      (typeof payload.date !== "string" ||
        Number.isNaN(Date.parse(payload.date)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
      });
    }

        const found = await eventService.getSingleEventDB(id as string);

        if (found.rowCount === 0) {
        return res.status(404).json({ success: false, message: "Event not found" });
          }

if (found.rows[0].organizer_id !== req.user?.id) {
  return res.status(403).json({ success: false, message: "You are not the owner of this event" });
}
    const result = await eventService.updateEventFromDB(payload,id as string);

    
    if (result.rowCount === 0) {
      const eventExists = await pool.query(
        "SELECT id FROM events WHERE id = $1",
        [id]
      );

      if (eventExists.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Total seats cannot be lower than tickets already sold",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0],
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// const deleteEvent = async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const organizerId = req.user?.user_id;
//     console.log(id,"   " ,organizerId);
    
//     const result = await eventService.deleteEvent(id as string,organizerId as string);
    
//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Event not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "Event deleted successfully",
//       data : result
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// };

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const found = await eventService.getSingleEventDB(id);

    if (found.rowCount === 0) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (found.rows[0].organizer_id !== req.user?.id) {
      return res.status(403).json({ success: false, message: "You are not the owner of this event" });
    }

    
    const bookings = await pool.query(
      `select id from bookings where event_id = $1 and status = 'confirmed'`,
      [id]
    );

    if (bookings.rows.length > 0) {
      return res.status(400).json({ success: false, message: "Event has confirmed bookings" });
    }

    await eventService.deleteEvent(id, req.user?.id);

    res.status(200).json({ success: true, message: "Event deleted successfully", data: null });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};





export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};