variable "project_id" {
    type = string
}

variable "region" {
    type = string
}

variable "zone" {
    type = string
}

variable "machine_type" {
    type = string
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

variable "vm_name" {
    type = string
}

variable "startup_script_filename" {
    type    = string
    default = "jump_server_userdata.sh"
}