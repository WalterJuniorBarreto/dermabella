package com.inventario.DermaBella.services;



import com.inventario.DermaBella.dto.UserCreateRequest;
import com.inventario.DermaBella.dto.UserResponse;
import com.inventario.DermaBella.dto.UserUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;


public interface UserService {

    Page<UserResponse> getAllUsers(Pageable pageable);

    UserResponse createUser(UserCreateRequest request);

    UserResponse updateUser(Long id, UserUpdateRequest request);

    void deleteUser(Long id);
    void hardDeleteUser(Long id);
}