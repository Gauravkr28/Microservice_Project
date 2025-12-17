package com.example.bookingservice.service;

import com.example.bookingservice.client.ResourceClient;
import com.example.bookingservice.client.UserClient;
import com.example.bookingservice.dto.ResourceDto;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private ResourceClient resourceClient;

    @Transactional
    public Booking createBooking(Booking booking) {
        // 1. Validate User
        Boolean userExists = userClient.validateUser(booking.getUserId());
        if (!Boolean.TRUE.equals(userExists)) {
            throw new RuntimeException("Invalid User ID");
        }

        // 2. Validate Resource
        ResourceDto resource = resourceClient.getResource(booking.getResourceId());
        if (resource == null || !Boolean.TRUE.equals(resource.getIsActive())) {
            throw new RuntimeException("Resource not available or inactive");
        }
        
        // 3. Check Quantity
        if (resource.getQuantity() != null && resource.getQuantity() <= 0) {
            throw new RuntimeException("Resource out of stock");
        }

        // 3. Check Availability
        List<Booking> overlaps = bookingRepository.findOverlappingBookings(
                booking.getResourceId(), booking.getStartTime(), booking.getEndTime());
        
        if (!overlaps.isEmpty()) {
            throw new RuntimeException("Resource is already booked for this time slot");
        }

        // 4. Save Booking
        // 5. Save Booking (Do NOT decrement quantity yet, wait for Admin approval)
        booking.setStatus("PENDING");
        return bookingRepository.save(booking);
    }

    public Booking updateStatus(Long id, String status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        
        // If Admin is confirming the booking, deduct quantity now
        if ("CONFIRMED".equalsIgnoreCase(status) && !"CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
            try {
                resourceClient.decreaseQuantity(booking.getResourceId());
            } catch (Exception e) {
                throw new RuntimeException("Failed to confirm: Resource out of stock or service unavailable");
            }
        }

        booking.setStatus(status);
        return bookingRepository.save(booking);
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @Transactional
    public void deleteBookingsByResource(Long resourceId) {
        bookingRepository.deleteByResourceId(resourceId);
    }
}
