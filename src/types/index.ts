// Types for the AWS IAM Explorer application

export interface Service {
  name: string;
  path: string;
}

export interface Action {
  name: string;
  path: string;
}

export interface ActionDetail {
  // The detail structure will be determined by the actual JSON files
  [key: string]: any;
}

export interface ServicesIndex {
  [serviceName: string]: string;
}

export interface ActionsIndex {
  [actionName: string]: string;
}