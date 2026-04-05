# /modules/gke/main.tf

resource "google_container_cluster" "primary" {
    name                         = var.cluster_name
    #location                     = var.region
    location                      = "asia-south1-a"  # for testing due to quota in free-trial

    network                      = var.network_id
    subnetwork                   = var.subnetwork_id
    networking_mode              = "VPC_NATIVE" 
    deletion_protection          = false
    
    remove_default_node_pool     = true
    initial_node_count           = 1

    private_cluster_config {
        enable_private_nodes      = true
        enable_private_endpoint   = true
        master_ipv4_cidr_block    = var.master_ipv4_cidr_block
    }

    master_authorized_networks_config {
        cidr_blocks {
            cidr_block            = var.authorized_ipv4_cidr_block
            display_name          = "jump server subnet"
        }
    }

    workload_identity_config {
        workload_pool            = "${var.project_id}.svc.id.goog"
    }

    ip_allocation_policy {
        cluster_secondary_range_name = "pod-range"
        services_secondary_range_name = "svc-range"
    }
}


resource "google_container_node_pool" "primary_nodes" {
    name         = "${var.cluster_name}-node-pool"
    #location    = var.region
    location     = "asia-south1-a"  # for testing due to quota in free-trial
    cluster      = google_container_cluster.primary.name
    node_count   = var.node_count

    node_config {
        machine_type    = var.machine_type
        service_account = var.service_account_email

        disk_size_gb    = 50
        disk_type       = "pd-standard"

        oauth_scopes    = ["https://www.googleapis.com/auth/cloud-platform"]

        workload_metadata_config {
            mode        = "GKE_METADATA"
        }
    }
}