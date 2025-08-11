provider "aws" {
  region = "us-east-2"
}

# 1. Create a KMS Key for password encryption
resource "aws_kms_key" "db_kms_key" {
  description             = "KMS key for encrypting DB passwords"
  deletion_window_in_days = 7
  enable_key_rotation     = true
}

# 2. Create a DB subnet group (replace subnet IDs with real ones if needed)
resource "aws_db_subnet_group" "default" {
  name       = "default-db-subnet-group"
  subnet_ids = ["subnet-0014fe156a9860e51", "subnet-01e4d38e8de71044e"] # Replace with actual subnet IDs

  tags = {
    Name = "My DB subnet group"
  }
}

# 3. Create the RDS MySQL Database
resource "aws_db_instance" "mydb" {
  allocated_storage      = 20
  storage_type           = "gp2"
  engine                 = "mysql"
  engine_version         = "8.0"
  instance_class         = "db.t3.micro"
  db_name                = "customerdb"
  username               = "admin"
  password               = "ChangeThisSecurely123!"  # Store safely in production
  db_subnet_group_name   = aws_db_subnet_group.default.name
  publicly_accessible    = true
  skip_final_snapshot    = true
  kms_key_id             = aws_kms_key.db_kms_key.arn
  storage_encrypted      = true

  tags = {
    Name = "MyDatabase"
  }
}
