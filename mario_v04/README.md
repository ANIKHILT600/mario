# MARIO_V04: DNS & HTTPS Security

## Enabling Custom Domain & Free SSL Setup

Because cloud IPs are ephemeral, we must formally transition to a secure Web Architecture utilizing Global Static IPs and Google Managed SSL.

### 1. Provision the Permanent Static IP

In `mario_v04`, a new `static_ip.tf` file has been added. This formally reserves an unchanging Google IPv4 address for your domain.

Navigate to `mario_v04/terraform/environments/dev` and run:

```bash
terraform apply
```

At the end of the output, you will see a shiny new `mario_public_static_ip: "xx.xx.xx.xx"`. Copy that IP!

### 2. Configure Cloudflare DNS (CRITICAL STEP)

Because you manage your domain via Cloudflare, you must strictly configure the A-Record on Cloudflare's Dashboard, **NOT** on dpdns.org.

1. Log into your Cloudflare Dashboard and navigate to DNS Records.
2. Click **Add Record**.
3. **Type:** `A` Record.
4. **Name:** `tarangan4u`
5. **IPv4 Address:** *(Paste your Google Static IP here!)*
6. **Proxy status:** ⚠️ **TURN OFF THE ORANGE PROXY CLOUD** (It must say **"DNS Only"** with a grey cloud).
7. Save the record.

*(Why DNS Only? If you leave the Cloudflare orange proxy ON, Cloudflare actively hides your real Google IP address. When Google Cloud attempts to verify your domain to issue the SSL certificate, the validation will permanently fail because Google cannot physically see its own Load Balancer IP behind Cloudflare's firewall.)*

### 3. Deploy the K8s Security Stack

Inside `mario_v04/k8s/ingress`, we created:
- `certificate.yaml` declaring your ownership of `tarangan4u.dpdns.org`.
- `frontendconfig.yaml` to seamlessly force all HTTP traffic into secure HTTPS.
- `ingress.yaml` updated to bind the Global IP and SSL Certificate to the Load Balancer.

From your Jenkins Server, deploy the complete encryption pipeline:

```bash
kubectl apply -f k8s/ingress/certificate.yaml
kubectl apply -f k8s/ingress/frontendconfig.yaml
kubectl apply -f k8s/ingress/ingress.yaml
```

### 4. Validate Certificate Provisioning!

Google will automatically launch a secure challenge sequence to verify your A-Record. Watch the cryptographic validation happen in real-time by running:

```bash
kubectl describe managedcertificate mario-ssl-cert
```
*(Wait 10 to 15 minutes! Once the Google hardware verifies your DNS-Only A-Record, the status will formally flip from `Provisioning` to `Active`).*

### 5. Final Validation in your Browser
Once the status is `Active`:
1. Open Google Chrome (or Edge).
2. Type `http://tarangan4u.dpdns.org` in the URL bar and press enter.
3. **The HTTP Redirect Test:** Google Cloud should violently redirect your browser from `http://` straight to `https://`.
4. **The Security Test:** You should see a green **Padlock Icon** next to your URL. Click the padlock and verify it says "Connection is secure".
5. Your Mario game is now officially serving production-grade, globally load-balanced encrypted traffic!
