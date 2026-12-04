package com.shadowbase.shadowbase.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.shadowbase.shadowbase.model.User;
import com.shadowbase.shadowbase.service.UserService;

@RestController
@RequestMapping("/api/database")
public class DatabaseUserController {

    private final UserService userService;

    public DatabaseUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }
}