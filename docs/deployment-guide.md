# AWS Deployment Guide

This guide deploys the Women's Health Prototype to a single Ubuntu 22.04 EC2 instance using Terraform, `systemd`, and Caddy.

## Deployment Shape

- Infrastructure: one public EC2 instance, one Elastic IP, one VPC, one public subnet, one security group.
- Backend: FastAPI behind `uvicorn`, managed by `systemd`, bound to `127.0.0.1:8000`.
- Frontend: Vite production build served from static files by Caddy.
- TLS: automatic Let's Encrypt certificates when `APP_DOMAIN` is a valid public hostname that points to the instance.

## Prerequisites

- Terraform `>= 1.6`
- AWS CLI configured with credentials that can create EC2, VPC, EIP, and IAM-free networking resources
- An SSH key pair on your workstation, for example `~/.ssh/id_ed25519` and `~/.ssh/id_ed25519.pub`
- A domain record pointed at the EC2 Elastic IP if you want HTTPS

## 1. Provision AWS Infrastructure

Copy the example variables file:

```bash
cd /home/seraphina-moon/projects/womens-health-prototype/infrastructure/terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars`:

- Set `ssh_ingress_cidr` to your public IP as `/32`
- Set `ssh_public_key_path` to your SSH public key path
- Leave `instance_type = "t3.small"` or change to `t3.medium`
- Set `domain_name` if you have a hostname ready

Apply the stack:

```bash
terraform init
terraform apply
```

Record the outputs:

- `public_ip`
- `public_dns`
- `site_url`

If you are using a domain, point the DNS `A` record to the `public_ip` output before enabling HTTPS.

## 2. Bootstrap the EC2 Instance

SSH to the server:

```bash
ssh -i ~/.ssh/id_ed25519 ubuntu@<public_ip>
```

Run the setup script as root:

```bash
cd /tmp
curl -fsSL https://raw.githubusercontent.com/<your-org>/<your-repo>/<your-branch>/deploy/aws-setup.sh -o aws-setup.sh
sudo bash aws-setup.sh
```

If you are deploying directly from the local workspace instead of GitHub, copy the script first:

```bash
scp -i ~/.ssh/id_ed25519 /home/seraphina-moon/projects/womens-health-prototype/deploy/aws-setup.sh ubuntu@<public_ip>:/tmp/aws-setup.sh
ssh -i ~/.ssh/id_ed25519 ubuntu@<public_ip> 'sudo bash /tmp/aws-setup.sh'
```

## 3. Configure Production Environment Values

The first deployment copies templates into persistent files:

- `/opt/womens-health-prototype/shared/backend.env`
- `/opt/womens-health-prototype/shared/frontend.env`

Review and adjust them after the first deploy if needed:

```bash
sudoedit /opt/womens-health-prototype/shared/backend.env
sudoedit /opt/womens-health-prototype/shared/frontend.env
```

Recommended values:

- `ALLOWED_ORIGINS=https://womens-health.sunshineagents.com`
- `VITE_API_BASE_URL=/api`

If you are using the EC2 IP only, keep `APP_DOMAIN=:80` in the deploy command. Caddy will serve HTTP only in that mode.

## 4. Deploy the Application

From the project root on your workstation:

```bash
REMOTE_HOST=<public_ip> \
SSH_KEY_PATH=~/.ssh/id_ed25519 \
APP_DOMAIN=womens-health.sunshineagents.com \
BACKEND_ALLOWED_ORIGINS=https://womens-health.sunshineagents.com \
bash deploy/deploy.sh
```

IP-only demo deployment:

```bash
REMOTE_HOST=<public_ip> \
SSH_KEY_PATH=~/.ssh/id_ed25519 \
APP_DOMAIN=:80 \
BACKEND_ALLOWED_ORIGINS=http://<public_ip> \
bash deploy/deploy.sh
```

What the deploy script does:

- uploads the repo contents without local virtualenvs or `node_modules`
- syncs the release to `/opt/womens-health-prototype/current`
- creates backend and frontend shared env files if they do not exist
- installs backend Python dependencies into `backend/.venv`
- runs `npm ci` and `npm run build` for the frontend
- installs `/etc/systemd/system/womens-health-backend.service`
- installs `/etc/caddy/Caddyfile`
- restarts the backend and Caddy
- runs a local backend health check

## 5. Verify the Deployment

On the server:

```bash
systemctl status womens-health-backend --no-pager
systemctl status caddy --no-pager
curl http://127.0.0.1:8000/health
```

From your workstation:

```bash
curl http://<public_ip>/api/health
```

If DNS is configured and `APP_DOMAIN` is a public hostname:

```bash
curl https://womens-health.sunshineagents.com/api/health
```

## Files Added For Deployment

- `infrastructure/terraform/`: AWS infrastructure definitions
- `deploy/aws-setup.sh`: base server provisioning
- `deploy/deploy.sh`: application deployment automation
- `systemd/womens-health-backend.service`: backend unit template
- `Caddyfile`: reverse proxy and static-site template
- `backend/.env.production`: backend env template
- `frontend/.env.production`: frontend env template

## Checklist

- [ ] AWS CLI credentials available
- [ ] Terraform applied successfully
- [ ] Security group allows `22` only from your IP and `80/443` from anywhere
- [ ] DNS points to the Elastic IP if using a domain
- [ ] `sudo bash /tmp/aws-setup.sh` completed on the instance
- [ ] `bash deploy/deploy.sh` completed from your workstation
- [ ] `systemctl status womens-health-backend` is healthy
- [ ] `curl /api/health` returns `200`
- [ ] HTTPS is active when using a valid public domain
