package com.hopehaven.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

@Entity
@Table(name = "sponsor_records")
public class SponsorRecord extends ManagedRecord {

    @Email
    @Size(max = 160)
    private String email;

    @NotBlank
    @Size(max = 100)
    private String supportArea;

    @PositiveOrZero
    @DecimalMax("999999999999.99")
    private BigDecimal monthlyAmount;

    @Size(min = 3, max = 3)
    private String currency;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getSupportArea() { return supportArea; }
    public void setSupportArea(String supportArea) { this.supportArea = supportArea; }
    public BigDecimal getMonthlyAmount() { return monthlyAmount; }
    public void setMonthlyAmount(BigDecimal monthlyAmount) { this.monthlyAmount = monthlyAmount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
}
