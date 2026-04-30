package com.inventario.DermaBella.entities;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "service_executions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceExecution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "salon_service_id", nullable = false)
    private SalonService salonService;

    @Column(nullable = false, length = 150)
    private String staffName;
    @Column(name = "registered_by")
    private String registeredBy;

    @Column(length = 500)
    private String comments;

    @Builder.Default
    @OneToMany(mappedBy = "execution", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ServiceConsumptionItem> consumedItems = new ArrayList<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime executionDate;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public void addConsumedItem(ServiceConsumptionItem item) {
        consumedItems.add(item);
        item.setExecution(this);
    }

    public void removeConsumedItem(ServiceConsumptionItem item) {
        consumedItems.remove(item);
        item.setExecution(null);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ServiceExecution execution)) return false;
        return id != null && id.equals(execution.getId());
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}