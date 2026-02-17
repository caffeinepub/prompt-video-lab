import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
  };

  // Store user profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Types for video metadata
  type VideoMetadata = {
    id : Text;
    prompt : Text;
    timestamp : Time.Time;
  };

  module VideoMetadata {
    public func create(id : Text, prompt : Text) : VideoMetadata {
      {
        id;
        prompt;
        timestamp = Time.now();
      };
    };
  };

  // Store video histories (persistent map to persistent arrays)
  let videoHistories = Map.empty<Principal, [VideoMetadata]>();

  public shared ({ caller }) func addVideoMetadata(id : Text, prompt : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add video metadata");
    };

    let newMetadata = VideoMetadata.create(id, prompt);
    let userHistory = switch (videoHistories.get(caller)) {
      case (null) { [] };
      case (?history) { history };
    };

    // Prepend new metadata to the existing history
    let updatedHistory = [newMetadata].concat(userHistory);
    videoHistories.add(caller, updatedHistory);
  };

  public query ({ caller }) func getVideoHistory() : async [VideoMetadata] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view video history");
    };

    switch (videoHistories.get(caller)) {
      case (null) { [] };
      case (?history) { history };
    };
  };

  public shared ({ caller }) func clearVideoHistory() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can clear video history");
    };

    videoHistories.remove(caller);
  };
};
