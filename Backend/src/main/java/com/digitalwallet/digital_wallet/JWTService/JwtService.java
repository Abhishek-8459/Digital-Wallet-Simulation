package com.digitalwallet.digital_wallet.JWTService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {
    @Value("${jwt.secret}")
    private String secretKey;

    private Key getKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(String username) {
        Map<String, Object> claims = new HashMap<>(); // Claims can include custom data (e.g., roles, permissions)
        claims.put("username", username); // Adding custom claim

        return Jwts.builder()
                .setClaims(claims) // Add claims to the token
                .setSubject(username) // Set the subject (e.g., the username)
                .setIssuedAt(new Date(System.currentTimeMillis())) // Current time as issue time
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 3)) // Token expiration time (3hours)
                .signWith( getKey(), SignatureAlgorithm.HS256) // Sign the token with the secret key
                .compact(); // Generate the token
    }

            private <T> T extractClaim(String token, Function<Claims, T> claimResolver) {
                final Claims claims = extractAllClaims(token);
                return claimResolver.apply(claims);
            }

            private Claims extractAllClaims(String token) {
                return Jwts.parserBuilder()
                        .setSigningKey(getKey())
                        .build()
                        .parseClaimsJws(token)
                        .getBody();
            }

            public String extractUserName(String token) {
                return extractClaim(token, Claims::getSubject);
            }

            public boolean validateToken(String token, UserDetails userDetails) {
                final String userName = extractUserName(token);
                return (userName.equals(userDetails.getUsername()) &&
                        !isTokenExpired(token));

            }
            private boolean isTokenExpired(String token) {
                return extractExpiration(token).before(new Date());
            }
            private Date extractExpiration(String token) {
                return extractClaim(token, Claims::getExpiration);
            }
}
