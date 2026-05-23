package dev.ana.rentacar.exception;

public class CarAlreadyBookedException extends RuntimeException {
    public CarAlreadyBookedException(String message) {
        super(message);
    }

    public CarAlreadyBookedException() {
        super("Car is already booked for that time window");
    }
}
