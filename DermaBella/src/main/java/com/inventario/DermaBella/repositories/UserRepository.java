package com.inventario.DermaBella.repositories;


import com.inventario.DermaBella.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailAndIsActiveTrue(String email);

    boolean existsByEmailAndIsActiveTrue(String email);


    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}