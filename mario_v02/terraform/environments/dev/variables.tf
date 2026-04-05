variable "project_id" { type = string }

variable "region" { 
    type = string
    default = "us-central1" 
    }

variable "zone" { 
    type = string 
    default = "us-central1-a" 
    }

variable "vpc_name"{ type = string }

variable "vpc_subnet_cidr" { type = string }

variable "gke_pod_cidr" { type = string }

variable "gke_svc_cidr" { type = string }

variable "jump_server_machine_type" { type = string }
variable "jenkins_server_machine_type" { type = string }

variable "gke_cluster_name" { type = string }
variable "gke_node_machine_type" { type = string }
variable "gke_node_count" { type = number }

variable "gke_master_ipv4_cidr" { type = string }
variable "gke_authorized_ipv4_cidr" { type = string }


variable "frontend_repo_name" { type = string }
variable "backend_repo_name" { type = string }