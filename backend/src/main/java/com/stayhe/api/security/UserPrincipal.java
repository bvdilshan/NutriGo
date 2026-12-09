package com.stayhe.api.security;

import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Spring Security {@link UserDetails} adapter wrapping a Stayhe {@link User}.
 */
@Getter
public class UserPrincipal implements UserDetails {

    private final String id;
    private final String email;
    private final String passwordHash;
    private final Role role;
    private final String firstName;
    private final String lastName;
    private final Collection<? extends GrantedAuthority> authorities;

    public UserPrincipal(User user) {
        this.id = user.getId() != null ? String.valueOf(user.getId()) : null;
        this.email = user.getEmail();
        this.passwordHash = user.getPasswordHash();
        this.role = user.getRole() != null ? user.getRole() : Role.ROLE_USER;
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.authorities = List.of(new SimpleGrantedAuthority(this.role.name()));
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
