# ==============================================================
# / environments / dev / main.tf
# ==============================================================

provider "google"{
    project = var.project_id
    region  = var.region
}

module "network" {
    source       = "../../modules/vpc"
    network_name = var.vpc_name
    region       = var.region
    subnet_cidr  = var.vpc_subnet_cidr
    pod_cidr     = var.gke_pod_cidr
    svc_cidr     = var.gke_svc_cidr
}

module "firewall" {
    source       = "../../modules/firewall"
    network_id   = module.network.network_id
}

module "service_account" {
    source       = "../../modules/service_account"
}

module "iam" {
    source           = "../../modules/iam"
    project_id       = var.project_id
    gke_sa_email     = module.service_account.gke_sa_email
    jump_sa_email    = module.service_account.jump_sa_email
    jenkins_sa_email = module.service_account.jenkins_sa_email
}

module "jump_vm" {
    source                  = "../../modules/vm"
    project_id              = var.project_id
    region                  = var.region
    zone                    = var.zone
    machine_type            = var.jump_server_machine_type
    network_id              = module.network.network_id
    subnetwork_id           = module.network.subnet_id
    service_account_email   = module.service_account.jump_sa_email
    vm_name                 = "gke-jump-server"
    startup_script_filename = "jump_server_userdata.sh"
}

module "jenkins_vm" {
    source                  = "../../modules/vm"
    project_id              = var.project_id
    region                  = var.region
    zone                    = var.zone
    machine_type            = var.jenkins_server_machine_type
    network_id              = module.network.network_id
    subnetwork_id           = module.network.subnet_id
    service_account_email   = module.service_account.jenkins_sa_email
    vm_name                 = "jenkins-server"
    startup_script_filename = "jenkins_userdata.sh"
}

module "frontend_repo" {
    source        = "../../modules/artifact_registry"
    region        = var.region
    repository_id = var.frontend_repo_name
    description   = "Docker repo for frontend images"
}

module "backend_repo" {
    source        = "../../modules/artifact_registry"
    region        = var.region
    repository_id = var.backend_repo_name
    description   = "Docker repo for backend images"
}

module "gke" {
  source                       = "../../modules/gke"
  project_id                   = var.project_id
  region                       = var.region
  cluster_name                 = var.gke_cluster_name
  machine_type                 = var.gke_node_machine_type
  node_count                   = var.gke_node_count
  network_id                   = module.network.network_id
  subnetwork_id                = module.network.subnet_id
  service_account_email        = module.service_account.gke_sa_email
  master_ipv4_cidr_block       = var.gke_master_ipv4_cidr
  authorized_ipv4_cidr_block   = var.gke_authorized_ipv4_cidr
}

