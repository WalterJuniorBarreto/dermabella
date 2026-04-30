package com.inventario.DermaBella.mapper;


import com.inventario.DermaBella.dto.UserResponse;
import com.inventario.DermaBella.entities.User;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserMapper {


    UserResponse toResponse(User user);

    User toEntity(UserResponse response);
}