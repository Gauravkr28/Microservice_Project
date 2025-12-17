package com.example.bookingservice.service;

import com.example.bookingservice.client.ResourceClient;
import com.example.bookingservice.client.UserClient;
import com.example.bookingservice.dto.ResourceDto;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.repository.BookingRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private UserClient userClient;

    @Mock
    private ResourceClient resourceClient;

    @InjectMocks
    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createBooking_Success() {
        Booking booking = new Booking();
        booking.setUserId(1L);
        booking.setResourceId(1L);

        ResourceDto resourceDto = new ResourceDto();
        resourceDto.setId(1L);
        resourceDto.setIsActive(true);

        when(userClient.validateUser(1L)).thenReturn(true);
        when(resourceClient.getResource(1L)).thenReturn(resourceDto);
        when(bookingRepository.findOverlappingBookings(any(), any(), any())).thenReturn(Collections.emptyList());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(i -> {
            Booking b = i.getArgument(0);
            b.setId(100L);
            return b;
        });

        Booking created = bookingService.createBooking(booking);
        Assertions.assertEquals(100L, created.getId());
        Assertions.assertEquals("CONFIRMED", created.getStatus());
    }

    @Test
    void createBooking_UserInvalid() {
        Booking booking = new Booking();
        booking.setUserId(99L);
        when(userClient.validateUser(99L)).thenReturn(false);

        Assertions.assertThrows(RuntimeException.class, () -> bookingService.createBooking(booking));
    }

    @Test
    void createBooking_ResourceInactive() {
        Booking booking = new Booking();
        booking.setUserId(1L);
        booking.setResourceId(1L);

        ResourceDto resourceDto = new ResourceDto();
        resourceDto.setIsActive(false);

        when(userClient.validateUser(1L)).thenReturn(true);
        when(resourceClient.getResource(1L)).thenReturn(resourceDto);

        Assertions.assertThrows(RuntimeException.class, () -> bookingService.createBooking(booking));
    }

    @Test
    void createBooking_Overlap() {
        Booking booking = new Booking();
        booking.setUserId(1L);
        booking.setResourceId(1L);

        ResourceDto resourceDto = new ResourceDto();
        resourceDto.setIsActive(true);

        when(userClient.validateUser(1L)).thenReturn(true);
        when(resourceClient.getResource(1L)).thenReturn(resourceDto);
        when(bookingRepository.findOverlappingBookings(any(), any(), any())).thenReturn(List.of(new Booking()));

        Assertions.assertThrows(RuntimeException.class, () -> bookingService.createBooking(booking));
    }
}
