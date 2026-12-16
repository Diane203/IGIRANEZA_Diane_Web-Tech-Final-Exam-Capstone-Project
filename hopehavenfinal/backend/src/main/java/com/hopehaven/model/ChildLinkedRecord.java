package com.hopehaven.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Transient;

@MappedSuperclass
public abstract class ChildLinkedRecord extends ManagedRecord {

    @Transient
    private Long childId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "child_id", nullable = false)
    private Child child;

    @JsonProperty("childId")
    public Long getChildId() {
        return child == null ? childId : child.getId();
    }

    @JsonProperty("childId")
    public void setChildId(Long childId) {
        this.childId = childId;
    }

    @JsonIgnore
    public Child getChild() {
        return child;
    }

    @JsonIgnore
    public void setChild(Child child) {
        this.child = child;
        this.childId = child == null ? null : child.getId();
    }
}
