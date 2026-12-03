import { pool } from "../../DB";
import type { IEvent } from "./event.interface";


const createEventInDb = async (payload: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `
    insert into events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    returning *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ]
  );

  return result;
};

const displayEventFromDb = async () => {
  const eventsList = await pool.query(`select * from events`);
  return eventsList;
};

const getSingleEventDB = async (id: string) => {
  const event = await pool.query(
    `
    select * from events
    where id = $1
    `,
    [id]
  );
  return event;
};


const updateEventFromDB = async (
  payload: Partial<IEvent>,
  id: string
) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),

      total_seats = COALESCE($6, total_seats),

      available_seats = COALESCE($6, total_seats)
        - (total_seats - available_seats),

      price = COALESCE($7, price),
      updated_at = NOW()

    WHERE id = $8
    AND (
      $6 IS NULL
      OR $6 >= (total_seats - available_seats)
    )

    RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ]
  );

  return result;
};

const deleteEvent = async (id: string, organizerId: string) => {
  const result = await pool.query(
    `
    delete from events
    where id = $1 and organizer_id = $2
    `,
    [id, organizerId]
  );
  return result;
};

export const eventService = {
  createEventInDb,
  displayEventFromDb,
  getSingleEventDB,
  updateEventFromDB,
  deleteEvent,
};