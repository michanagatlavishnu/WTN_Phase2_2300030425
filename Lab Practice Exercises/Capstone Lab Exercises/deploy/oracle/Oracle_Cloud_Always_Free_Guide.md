# Oracle Cloud Always Free (₹0) Setup Guide — CampusCore

> **Budget:** Strictly **₹0 / month** (NO Pay-As-You-Go upgrade, NO paid add-ons, NO purchased domain).

## Current Oracle Cloud Always Free Ampere A1 Limits (Verified 2026)

| Resource | Always Free Limit | CampusCore Target |
|---|---:|---:|
| Ampere A1 (`VM.Standard.A1.Flex`, ARM64) | **2 OCPUs / 12 GB RAM** *(1,500 OCPU-hrs + 9,000 GB-hrs/mo)* | **2 OCPUs / 12 GB RAM** |
| Block Storage (boot + block) | **200 GB** total | **50 GB** boot volume |
| Outbound Data Transfer | **10 TB / month** | < 10 GB/mo |
| Public IPv4 (ephemeral or reserved) | 1 included with VNIC | 1 public IPv4 |
| HTTPS Hostname | Free **`<ip-with-dashes>.sslip.io`** or **`duckdns.org`** + Let's Encrypt | Automatic via Caddy |

> **Important:** Stay at **≤ 2 OCPUs and ≤ 12 GB RAM** (Oracle reduced the old 4 OCPU / 24 GB free limit in mid-2026). All CampusCore Docker images (`mysql:8.0`, `apache/kafka:3.9.0`, `eclipse-temurin:21-*-alpine`, `node:22-alpine`, `nginx:1.27-alpine`, `caddy:2-alpine`) natively support **`linux/arm64`**.

---

## Step 1 — Create Your Always Free Account (Manual: OTP & Verification)

1. Open `https://www.oracle.com/cloud/free/` and click **Start for free**.
2. Choose a **Home Region** near you (e.g., *India South (Hyderabad)* or *India West (Mumbai)* — note: Always Free resources **must** be created in your Home Region).
3. Complete email verification, phone OTP, and card verification (Oracle only runs a temporary authorization check — **do NOT click Upgrade to Paid**).

## Step 2 — Launch the Always Free Ubuntu ARM64 VM

1. Go to **Compute → Instances → Create Instance**.
2. Name: `campuscore-server`
3. **Placement:** Select your Home Region's Availability Domain (if one hits *Out of host capacity*, try another AD if available or retry off-peak).
4. **Image:** **Canonical Ubuntu 24.04 Minimal / Standard (`aarch64` / ARM)**.
5. **Shape:** **Ampere → `VM.Standard.A1.Flex`** — set **2 OCPUs**, **12 GB memory**. Confirm the green **`Always Free-eligible`** badge is shown!
6. **Networking:** Create new VCN with **Assign a public IPv4 address** checked.
7. **Add SSH Keys:** Choose **Generate a key pair for me** and download the **Private Key (`.key`)** securely (never share it in chat or commit it to GitHub!).
8. **Boot Volume:** Keep default **50 GB** (well inside the 200 GB Always Free allowance).
9. Click **Create**. Wait until status is **Running**, then copy the **Public IPv4 Address**.

## Step 3 — Allow ONLY HTTP (80) and HTTPS (443) in Oracle VCN Firewall

1. On the instance page, click the **Subnet** link → **Default Security List**.
2. Click **Add Ingress Rules** and add two rules (leave `22` SSH intact; do **NOT** open `3306`, `9092`, `8761`, `8080`–`8084`):
   - Source CIDR: `0.0.0.0/0`, Protocol: `TCP`, Destination Port Range: **`80`**
   - Source CIDR: `0.0.0.0/0`, Protocol: `TCP`, Destination Port Range: **`443`**

## Step 4 — Transfer Code & Run the Automated Deploy Script

From PowerShell on Windows (using built-in `ssh` and `scp` — **no Docker Desktop or WSL 2 needed**):

```powershell
# Restrict key permissions once (Windows OpenSSH requirement)
# Copy the project cleanly (excluding node_modules, target, dist, .git) OR git clone on the VM:
ssh -i "C:\path\to\ssh-key.key" ubuntu@YOUR_PUBLIC_IP
```

On the Ubuntu VM:

```bash
git clone https://github.com/michanagatlavishnu/Wipro-TalentNext-Day-wise-Lab-Practice-Exercises.git
cd "Wipro-TalentNext-Day-wise-Lab-Practice-Exercises/Lab Practice Exercises/Capstone Lab Exercises"
chmod +x deploy/oracle/setup_and_deploy.sh deploy/mysql/apply_migrations.sh
ACME_EMAIL="you@example.com" bash deploy/oracle/setup_and_deploy.sh
```

*(Optional cleaner free hostname: register a free subdomain on `https://www.duckdns.org/`, point it to `YOUR_PUBLIC_IP`, and pass `DOMAIN_NAME="campuscore-demo.duckdns.org"`.)*

## Troubleshooting — "Out of host capacity"

Always Free Ampere A1 capacity fills up in busy regions. If you see `Out of host capacity`:
- Try another Availability Domain in the same region (if your region has multiple ADs).
- Try **1 OCPU / 6 GB RAM** temporarily (still enough with the script's 2 GB swap fallback, then resize to 2 OCPU / 12 GB when capacity opens).
- Retry during off-peak hours (early morning IST).
- **Do NOT upgrade to a paid plan or pick a paid shape.**
