variable "project_id" {
    type = string
}

variable "region" {
    type = string
}

variable "cluster_name" {
    type = string
}

variable "machine_type" {
    type = string
}

variable "node_count" {
    type = number
}

variable "network_id" {
    type = string
}

variable "subnetwork_id" {
    type = string
}

variable "service_account_email" {
    type = string
}

variable "master_ipv4_cidr_block" {
    type = string
}

variable "authorized_ipv4_cidr_block" {
    type = string
}