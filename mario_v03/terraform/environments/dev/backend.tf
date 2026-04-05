terraform {
  backend "gcs" {
    bucket  = "mario-tf-state-491714"
    prefix  = "terraform/state/dev"
  }
}
