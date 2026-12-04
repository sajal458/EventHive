
import type { Request, Response } from "express";
import { bookingServices } from "./booking.service";

const bookTickets=async (req: Request,res: Response)=>{
  try {
    const id = req.user?.user_id;
    const { event_id, tickets_booked } = req.body;

    if (!event_id || !tickets_booked || tickets_booked <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid event id and tickets booked are required",
      });
    }

    const result=await bookingServices.bookTicketsIntoDb(id , req.body);

    if (!result.data){
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }
    

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.data,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.user_id;
    const result = await bookingServices.getUserBookingsFromDb(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const cancelBooking =async (req: Request, res: Response) => {
  try {
    const bookingId=Number(req.params.id);

    if (isNaN(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const userId=req.user?.user_id;
    const result=await bookingServices.cancelBookingInDb(bookingId, userId);

    if (!result.data){
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.data,
    });
  } catch (err: any){
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const bookingControllers ={
  bookTickets,
  getUserBookings,
  cancelBooking,
};