import {Pool} from 'pg'
import config from '../config';

export const pool = new Pool({
    connectionString : config.connectionSting
})

export const initDB=async()=>{
    try {
       await pool.query (`
    create table if not exists users (
    id serial primary key,
    name varchar(255) not null,
    email varchar(255) unique not null,
    password varchar(255) not null,
    role varchar(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
    created_at timestamp default now(),
    updated_at timestamp default now()
);`)

    await pool.query(`
    create table if not exists events (
    id serial primary key,
    title varchar(255) not null,
    description text not null,
    category varchar(100) not null,
    date timestamp not null,
    location varchar(255) not null,
    total_seats integer not null check (total_seats > 0),
    available_seats integer not null check (available_seats>= 0 and available_seats<=total_seats),
    price decimal(10,2) not null check (price>= 0),
    organizer_id integer not null references users(id),
    created_at timestamp default now(),
    updated_at timestamp default now()
);`)

        await pool.query(`
    create table if not exists bookings (
    id serial primary key,
    event_id integer not null references events(id) on delete cascade,
    attendee_id integer not null references users(id),
    tickets_booked integer not null check (tickets_booked>0),
    total_price decimal(10,2) not null check (total_price >= 0),
    status varchar(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    created_at timestamp default now(),
    updated_at timestamp default now()
);  
    `)

    } catch (error) {
        console.log('something went wrong');
        
    }

}

