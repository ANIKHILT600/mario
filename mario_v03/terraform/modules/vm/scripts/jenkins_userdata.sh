#!/bin/bash
# 1. Update and system utilities
apt-get update -y
apt-get install -y openjdk-17-jre git apt-transport-https ca-certificates curl gnupg lsb-release

# 2. Install Jenkins (Bulletproof Key Fetch)
curl -sL "https://keyserver.ubuntu.com/pks/lookup?op=get&search=0x7198F4B714ABFC68" | sudo tee /usr/share/keyrings/jenkins-keyring.asc > /dev/null
echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] https://pkg.jenkins.io/debian-stable binary/" | sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null
apt-get update -y
apt-get install -y jenkins

# 3. Install Docker (So Jenkins can build images)
curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io

# 4. Add Jenkins to the Docker Group
usermod -aG docker jenkins
systemctl restart jenkins

# 5. Install kubectl, Helm, and GKE Auth Plugin (So Jenkins can deploy to GKE)
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
bash get_helm.sh

apt-get update -y
apt-get install -y google-cloud-sdk-gke-gcloud-auth-plugin

# 6. Install Trivy (Container Vulnerability Scanner)
wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo gpg --dearmor --yes -o /usr/share/keyrings/trivy.gpg
echo "deb [signed-by=/usr/share/keyrings/trivy.gpg] https://aquasecurity.github.io/trivy-repo/deb $(lsb_release -sc) main" | sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null
apt-get update -y
apt-get install -y trivy

# 7. Start SonarQube via Docker
# SonarQube uses ElasticSearch, which strictly requires max_map_count to be increased
echo "vm.max_map_count=262144" >> /etc/sysctl.conf
sysctl -p

sleep 10 # Give Docker a moment to fully initialize
docker run -d --name sonarqube --restart unless-stopped -p 9000:9000 sonarqube:lts-community
