variable "aws_region" {
  description = "AWS region for the deployment."
  type        = string
  default     = "us-west-2"
}

variable "project_name" {
  description = "Name prefix for AWS resources."
  type        = string
  default     = "womens-health-prototype"
}

variable "environment" {
  description = "Deployment environment label."
  type        = string
  default     = "prod"
}

variable "instance_type" {
  description = "EC2 instance type."
  type        = string
  default     = "t3.small"
}

variable "root_volume_size" {
  description = "Root EBS volume size in GiB."
  type        = number
  default     = 20
}

variable "ssh_ingress_cidr" {
  description = "Single CIDR allowed to SSH to the instance."
  type        = string
}

variable "ssh_public_key_path" {
  description = "Path to the SSH public key that Terraform imports into AWS."
  type        = string
}

variable "key_pair_name" {
  description = "AWS EC2 key pair name."
  type        = string
  default     = "womens-health-prototype"
}

variable "domain_name" {
  description = "Optional public domain pointed at the instance."
  type        = string
  default     = ""
}

variable "app_port" {
  description = "Backend port bound on localhost."
  type        = number
  default     = 8000
}
