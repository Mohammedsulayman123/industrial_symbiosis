# How to Generate Matches

## Problem: No Matches Found

If you're not seeing matches, here are the common reasons and solutions:

### 1. Need at Least 2 Profiles
**Requirement:** You need at least 2 company profiles uploaded to generate matches.

**Solution:**
1. Upload `test_company.txt` (Steel Rolling Mill A)
2. Upload `test_company_2.txt` (Chemical Processing Plant B)
3. Wait for profiles to be processed
4. Generate matches (see below)

### 2. Matches Not Generated Automatically

Matches are usually generated automatically when a profile is uploaded, but this requires:
- MCP client (Gemini API) to be configured
- `GEMINI_API_KEY` environment variable set

**If MCP is not available**, use the manual match generation:

## Solution: Manual Match Generation

### Option 1: Using API Endpoint (Recommended)

**Using curl:**
```bash
curl -X POST http://localhost:8080/api/v1/matches/generate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

**Using the frontend:**
- Go to the Dashboard
- Click the "Generate Matches" button (if available)
- Or use the browser console to call the API

### Option 2: Using Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Make sure you're logged in (check localStorage for auth_token)
4. Run this JavaScript:

```javascript
fetch('http://localhost:8080/api/v1/matches/generate', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token'),
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Match generation started:', data))
.catch(err => console.error('Error:', err));
```

### Option 3: Check Backend Logs

After triggering match generation, check your backend server logs. You should see:
```
Creating test matches...
Found X profiles. Creating matches...
✓ Created match: Profile A -> Profile B (score: 85.0, distance: 12.5 km)
Test match creation completed!
```

## Verify Matches Were Created

1. Go to any profile page
2. Click "View Matches" or navigate to `/profiles/{profile_id}/matches`
3. You should see match cards with all the features

## Troubleshooting

### "Need at least 2 profiles" error
- Upload more company profiles
- Check that profiles were saved successfully

### Matches still not showing
1. Check backend logs for errors
2. Verify database connection
3. Check that profiles have outputs/inputs defined
4. Restart the backend server

### Match generation takes time
- Match generation runs asynchronously
- Wait a few seconds and refresh the matches page
- Check backend logs for progress

## Example Workflow

1. **Upload first profile:**
   ```
   Upload: test_company.txt
   → Creates: Steel Rolling Mill A profile
   ```

2. **Upload second profile:**
   ```
   Upload: test_company_2.txt
   → Creates: Chemical Processing Plant B profile
   ```

3. **Generate matches:**
   ```
   POST /api/v1/matches/generate
   → Creates matches between profiles
   ```

4. **View matches:**
   ```
   Navigate to: /profiles/{steel_mill_id}/matches
   → See match cards with all details
   ```

## Quick Test

To quickly test if everything works:

1. Make sure you have 2+ profiles uploaded
2. Call the generate endpoint
3. Check the matches page for a profile
4. You should see match cards with:
   - Circular score meter
   - Waste → Resource mapping
   - AI reasoning
   - Confidence breakdown
   - Comparison panel
   - Distance information

