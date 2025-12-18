# Deployment & Production Checklist

Complete checklist for deploying JWT authentication to production.

---

## 🔐 Pre-Deployment Security Checklist

### JWT Secrets
- [ ] Generate strong JWT_SECRET (minimum 32 characters, random)
  ```bash
  openssl rand -base64 32
  ```
- [ ] Generate strong JWT_REFRESH_SECRET (different from JWT_SECRET)
- [ ] Store secrets in production `.env` file (NEVER in code)
- [ ] Use different secrets for different environments (dev, staging, prod)
- [ ] Secrets are at least 32 bytes (256 bits)

### Database Security
- [ ] Database user has minimal required permissions
- [ ] Database is not accessible from internet (use VPN/bastion host)
- [ ] Database backups are encrypted
- [ ] Database password is strong and stored securely
- [ ] Enable SSL/TLS for database connections

### Environment Configuration
- [ ] `.env` file exists in production (NOT in git)
- [ ] `.env` has appropriate file permissions (600 or similar)
- [ ] All required variables are set (no defaults in production)
- [ ] No hardcoded secrets in any files
- [ ] HTTPS is enforced for all API calls
- [ ] CORS is configured to specific domains only

### Code Security
- [ ] No console.log statements with sensitive data
- [ ] Error messages don't reveal system details
- [ ] Rate limiting is configured
- [ ] CORS is restricted to known domains
- [ ] CSRF protection is in place
- [ ] Input validation is on all endpoints

---

## 🗄️ Database Checklist

### Migration
- [ ] Migration file exists: `migrations/001_create_tokens_table.sql`
- [ ] Migration tested in development
- [ ] Migration tested in staging
- [ ] Tokens table created in production database
- [ ] Proper indexes are created
- [ ] Foreign keys are set up correctly

### Verification
```sql
-- Run in production database
\d tokens;  -- Should show table structure
SELECT * FROM pg_stat_user_indexes WHERE relname = 'tokens';  -- Check indexes
```

- [ ] Tokens table exists
- [ ] All columns are present
- [ ] Foreign key to users table exists
- [ ] Unique constraint on refresh_token exists
- [ ] Indexes are created

### Backup Strategy
- [ ] Daily automated backups configured
- [ ] Backups tested for recovery
- [ ] Point-in-time recovery capability enabled
- [ ] Backup retention policy defined
- [ ] Offsite backup storage configured

---

## 📦 Deployment Process

### Before Deployment
- [ ] All code reviewed and tested
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] No console errors or warnings
- [ ] Performance tested (load testing if applicable)
- [ ] Security scan completed (OWASP)

### Deployment Steps
1. [ ] Create production `.env` file with real secrets
2. [ ] Run database migration: `psql -U prod_user -d prod_db -f migrations/001_create_tokens_table.sql`
3. [ ] Verify database setup: Check tokens table exists
4. [ ] Set environment variables on server
5. [ ] Install dependencies: `npm install --production`
6. [ ] Build if needed: `npm run build`
7. [ ] Start server: `npm start`
8. [ ] Test all endpoints with production URL
9. [ ] Monitor logs for errors

### Post-Deployment
- [ ] Application is responding to health checks
- [ ] Login endpoint working
- [ ] Token generation verified
- [ ] Refresh endpoint working
- [ ] Logout endpoint working
- [ ] Protected routes accessible with valid token
- [ ] Invalid tokens properly rejected
- [ ] Error messages are appropriate
- [ ] Logs are being collected

---

## 🧪 Production Testing

### Manual Testing
```bash
# Test login
curl -X POST https://api.example.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Test protected route (use token from login response)
curl -X GET https://api.example.com/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test refresh token
curl -X POST https://api.example.com/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"YOUR_REFRESH_TOKEN"}'
```

### Verification Tests
- [ ] Login with valid credentials works
- [ ] Login with invalid credentials fails (401)
- [ ] Protected route requires token (401 without token)
- [ ] Protected route with invalid token fails (401)
- [ ] Protected route with expired token fails (401, code: TOKEN_EXPIRED)
- [ ] Refresh token generates new access token
- [ ] Refresh with invalid token fails (401)
- [ ] Logout revokes token
- [ ] Can't use revoked token even if not expired
- [ ] Token info endpoint returns correct metadata

---

## 🔍 Monitoring & Logging

### Logs to Monitor
- [ ] Authentication errors logged
- [ ] Token generation logged
- [ ] Token refresh attempts logged
- [ ] Failed login attempts logged
- [ ] Invalid token attempts logged
- [ ] Database errors logged

### Metrics to Track
- [ ] Login success rate
- [ ] Token refresh rate
- [ ] Average response time
- [ ] Error rate by endpoint
- [ ] Database connection pool usage
- [ ] Token table growth rate

### Alerts to Configure
- [ ] Authentication failure spike (> 10 fails/min)
- [ ] High error rate (> 5% of requests)
- [ ] Database connection failures
- [ ] Server response time > 1 second
- [ ] Disk space low
- [ ] Memory usage high

---

## 📊 Performance Optimization

### Database Optimization
- [ ] Indexes are created on frequently queried columns
- [ ] Connection pooling is configured
- [ ] Query performance is monitored
- [ ] Slow queries are identified and optimized
- [ ] Database statistics are updated

### Application Optimization
- [ ] Caching is implemented for static resources
- [ ] Database queries are optimized
- [ ] Unnecessary database calls are eliminated
- [ ] Response compression is enabled
- [ ] CDN is configured if applicable

### Load Testing Results
- [ ] Test with expected peak load
- [ ] Monitor response times under load
- [ ] Monitor database under load
- [ ] No memory leaks detected
- [ ] No connection pool exhaustion

```bash
# Example load test with Apache Bench
ab -n 1000 -c 10 -H "Authorization: Bearer TOKEN" \
  https://api.example.com/api/auth/me
```

---

## 🔄 Maintenance & Updates

### Regular Tasks
- [ ] Monitor error logs daily
- [ ] Review security alerts
- [ ] Check database size growth
- [ ] Verify backups are successful
- [ ] Review access logs for suspicious activity

### Weekly Tasks
- [ ] Check performance metrics
- [ ] Review token table for orphaned records
- [ ] Verify all endpoints are responding
- [ ] Check disk space usage

### Monthly Tasks
- [ ] Review logs for security issues
- [ ] Analyze performance trends
- [ ] Review and update rate limits if needed
- [ ] Test disaster recovery
- [ ] Update dependencies if needed

### Security Maintenance
- [ ] Keep Node.js updated
- [ ] Keep dependencies updated
- [ ] Review security advisories
- [ ] Rotate secrets periodically (quarterly)
- [ ] Review access logs for suspicious patterns

---

## 🚨 Incident Response

### If Token Generation Fails
1. [ ] Check server logs for errors
2. [ ] Verify JWT_SECRET is set
3. [ ] Verify JWT_REFRESH_SECRET is set
4. [ ] Restart application
5. [ ] Check database connectivity

### If Database Is Unreachable
1. [ ] Check network connectivity
2. [ ] Verify database server is running
3. [ ] Check firewall rules
4. [ ] Verify credentials in .env
5. [ ] Check database logs
6. [ ] Failover to replica if available

### If Tokens Table Is Corrupted
1. [ ] Take database offline for maintenance
2. [ ] Backup database
3. [ ] Drop tokens table
4. [ ] Run migration again
5. [ ] Bring database back online
6. [ ] Restart application
7. [ ] Users need to re-login

### If Private Keys Are Compromised
1. [ ] **CRITICAL**: Invalidate all existing tokens
2. [ ] [ ] Generate new JWT_SECRET
3. [ ] [ ] Generate new JWT_REFRESH_SECRET
4. [ ] [ ] Update .env in production
5. [ ] [ ] Restart application
6. [ ] [ ] All users must re-login
7. [ ] [ ] Review logs for unauthorized access

---

## 📋 Rollback Plan

### If Critical Issues After Deployment

**Option 1: Quick Fix (Recommended)**
1. [ ] Identify the issue
2. [ ] Fix in code
3. [ ] Test in staging
4. [ ] Deploy fix
5. [ ] Monitor logs

**Option 2: Rollback**
1. [ ] Ensure database migration is compatible with previous version
2. [ ] Revert to previous application version
3. [ ] Monitor for issues
4. [ ] Prepare fix
5. [ ] Re-deploy with fix

---

## 🎯 Launch Day Checklist

### Pre-Launch (24 hours before)
- [ ] Final code review completed
- [ ] All tests passing
- [ ] Database backed up
- [ ] Staging deployment successful
- [ ] Production environment prepared
- [ ] Monitoring configured
- [ ] Alert thresholds set
- [ ] Incident response team briefed

### Launch
- [ ] Create backup of production database
- [ ] Run database migration
- [ ] Deploy application code
- [ ] Verify application is running
- [ ] Test login endpoint
- [ ] Test protected routes
- [ ] Monitor error logs
- [ ] Verify database is receiving data

### Post-Launch (24 hours after)
- [ ] Monitor for errors
- [ ] Check performance metrics
- [ ] Verify no data corruption
- [ ] Check database size
- [ ] Review logs for issues
- [ ] Communicate status to team
- [ ] Document any issues

---

## 📞 Support & Troubleshooting

### Common Production Issues

**Issue**: "JWT_SECRET is not defined"
- Check .env file exists in production
- Check environment variables are loaded
- Restart application

**Issue**: "Token table doesn't exist"
- Verify migration was run
- Check tokens table with: `\d tokens`
- Run migration if missing

**Issue**: "Can't connect to database"
- Check database server is running
- Verify network connectivity
- Check firewall rules
- Verify .env credentials

**Issue**: "Invalid token always"
- Verify JWT_SECRET matches token generation
- Check system clock (time must be synchronized)
- Check token wasn't modified

---

## 🎓 Team Training

- [ ] Backend team trained on deployment process
- [ ] Support team trained on troubleshooting
- [ ] Ops team trained on monitoring
- [ ] Team has access to documentation
- [ ] Team knows who to contact for issues
- [ ] Incident response procedures documented

---

## ✅ Final Sign-Off

- [ ] **Technical Lead**: _________________ Date: _______
- [ ] **Security Officer**: _________________ Date: _______
- [ ] **DevOps**: _________________ Date: _______
- [ ] **QA**: _________________ Date: _______

---

## 📚 Related Documentation

- See `QUICK_START.md` for setup steps
- See `JWT_IMPLEMENTATION_GUIDE.md` for detailed instructions
- See `ARCHITECTURE_DIAGRAMS.md` for system architecture
- See `README_JWT.md` for overview

---

**Status**: 🚀 **Ready for Production Deployment**

Keep this checklist for future reference and updates!
